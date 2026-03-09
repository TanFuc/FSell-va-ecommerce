import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { nanoid } from 'nanoid';
import Redis from 'ioredis';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto, OrderStatus } from './dto/update-order-status.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { OrderResponse, OrderWithUser } from './interfaces/order-response.interface';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { CacheKey } from '../../common/constants/cache-keys.constant';
import { AppConstant } from '../../common/constants/app.constant';
import { EnvironmentVariables } from '../../config/env.interface';

@Injectable()
export class OrdersService {
  private readonly redis: Redis;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {
    this.redis = new Redis({
      host: configService.get<string>('REDIS_HOST') ?? 'localhost',
      port: configService.get<number>('REDIS_PORT') ?? 6379,
      password: configService.get<string>('REDIS_PASSWORD') ?? undefined,
    });
  }

  async create(userId: string, dto: CreateOrderDto): Promise<OrderResponse> {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Order must have at least one item');
    }

    const productIds = dto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        name: true,
        price: true,
        discountPrice: true,
        stock: true,
        isAvailable: true,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of dto.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new BadRequestException(`Product ${item.productId} not found`);
      }
      if (!product.isAvailable) {
        throw new BadRequestException(`Product ${product.name} is not available`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Not enough stock for ${product.name}. Available: ${product.stock}`,
        );
      }
    }

    let totalAmount = 0;
    const orderItems: {
      productId: string;
      productName: string;
      productPrice: number;
      quantity: number;
      subtotal: number;
    }[] = [];

    for (const item of dto.items) {
      const product = productMap.get(item.productId);
      if (!product) continue;

      const price = product.discountPrice
        ? Number(product.discountPrice)
        : Number(product.price);
      const subtotal = price * item.quantity;
      totalAmount += subtotal;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        productPrice: price,
        quantity: item.quantity,
        subtotal,
      });
    }

    let discountAmount = 0;
    let couponId: string | null = null;

    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: dto.couponCode.toUpperCase() },
      });

      if (!coupon) {
        throw new BadRequestException('Coupon not found');
      }

      if (!coupon.isActive) {
        throw new BadRequestException('Coupon is not active');
      }

      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        throw new BadRequestException('Coupon has expired');
      }

      if (coupon.maxUsage && coupon.usedCount >= coupon.maxUsage) {
        throw new BadRequestException('Coupon usage limit reached');
      }

      const minOrderAmount = Number(coupon.minOrderAmount);
      if (totalAmount < minOrderAmount) {
        throw new BadRequestException(
          `Minimum order amount for this coupon is ${minOrderAmount}`,
        );
      }

      const discountValue = Number(coupon.discountValue);
      if (coupon.discountType === 'percentage') {
        discountAmount = (totalAmount * discountValue) / 100;
      } else {
        discountAmount = discountValue;
      }

      discountAmount = Math.min(discountAmount, totalAmount);
      couponId = coupon.id;
    }

    const finalAmount = totalAmount - discountAmount;
    const orderNumber = this.generateOrderNumber();

    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: 'pending',
          totalAmount,
          discountAmount,
          finalAmount,
          shippingAddress: dto.shippingAddress,
          shippingPhone: dto.shippingPhone,
          recipientName: dto.recipientName,
          note: dto.note,
          couponId,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
        },
      });

      for (const item of dto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: {
            usedCount: {
              increment: 1,
            },
          },
        });
      }

      return newOrder;
    });

    await this.redis.del(CacheKey.cart(userId));

    return order;
  }

  async findAllByUser(
    userId: string,
    query: QueryOrderDto,
  ): Promise<PaginatedResult<OrderResponse>> {
    const {
      page = AppConstant.DEFAULT_PAGE,
      limit = AppConstant.DEFAULT_LIMIT,
      status,
    } = query;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: Prisma.OrderWhereInput = { userId };

    if (status) {
      where.status = status;
    }

    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOneByUser(userId: string, id: string): Promise<OrderResponse> {
    const order = await this.prisma.order.findFirst({
      where: { id, userId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async cancelOrder(userId: string, id: string): Promise<OrderResponse> {
    const order = await this.prisma.order.findFirst({
      where: { id, userId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== 'pending') {
      throw new ForbiddenException('Only pending orders can be cancelled');
    }

    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const cancelled = await tx.order.update({
        where: { id },
        data: { status: 'cancelled' },
        include: { items: true },
      });

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      if (order.couponId) {
        await tx.coupon.update({
          where: { id: order.couponId },
          data: {
            usedCount: {
              decrement: 1,
            },
          },
        });
      }

      return cancelled;
    });

    return updatedOrder;
  }

  // Admin methods
  async findAll(
    query: QueryOrderDto,
  ): Promise<PaginatedResult<OrderWithUser>> {
    const {
      page = AppConstant.DEFAULT_PAGE,
      limit = AppConstant.DEFAULT_LIMIT,
      status,
      userId,
      orderNumber,
      startDate,
      endDate,
    } = query;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: Prisma.OrderWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (userId) {
      where.userId = userId;
    }

    if (orderNumber) {
      where.orderNumber = { contains: orderNumber, mode: 'insensitive' };
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take,
        include: {
          items: true,
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string): Promise<OrderWithUser> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
  ): Promise<OrderWithUser> {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
      include: {
        items: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
    });

    return updatedOrder;
  }

  private generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = nanoid(6).toUpperCase();
    return `ORD-${year}${month}${day}-${random}`;
  }
}
