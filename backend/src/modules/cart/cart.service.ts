import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { PrismaService } from '../../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartData, CartItem } from './interfaces/cart.interface';
import { CacheKey, CacheTTL } from '../../common/constants/cache-keys.constant';
import { EnvironmentVariables } from '../../config/env.interface';

@Injectable()
export class CartService {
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

  async getCart(userId: string): Promise<CartData> {
    const cartKey = CacheKey.cart(userId);
    const cartData = await this.redis.get(cartKey);

    if (!cartData) {
      return this.createEmptyCart();
    }

    const cart = JSON.parse(cartData) as CartData;
    return this.syncCartWithDb(userId, cart);
  }

  async addItem(userId: string, dto: AddToCartDto): Promise<CartData> {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
      select: {
        id: true,
        name: true,
        price: true,
        discountPrice: true,
        stock: true,
        imageUrls: true,
        isAvailable: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (!product.isAvailable) {
      throw new BadRequestException('Product is not available');
    }

    if (product.stock < dto.quantity) {
      throw new BadRequestException(
        `Only ${product.stock} items available in stock`,
      );
    }

    const cart = await this.getCart(userId);
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId === dto.productId,
    );

    const price = product.discountPrice
      ? Number(product.discountPrice)
      : Number(product.price);
    const imageUrl = product.imageUrls[0] ?? '';

    if (existingItemIndex >= 0) {
      const existingItem = cart.items[existingItemIndex];
      if (existingItem) {
        const newQuantity = existingItem.quantity + dto.quantity;
        if (newQuantity > product.stock) {
          throw new BadRequestException(
            `Cannot add more. Only ${product.stock} items available`,
          );
        }
        existingItem.quantity = newQuantity;
        existingItem.stock = product.stock;
      }
    } else {
      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        price,
        quantity: dto.quantity,
        imageUrl,
        stock: product.stock,
      };
      cart.items.push(newItem);
    }

    return this.saveCart(userId, cart);
  }

  async updateItem(
    userId: string,
    productId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartData> {
    const cart = await this.getCart(userId);
    const itemIndex = cart.items.findIndex(
      (item) => item.productId === productId,
    );

    if (itemIndex < 0) {
      throw new NotFoundException('Item not found in cart');
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { stock: true, isAvailable: true },
    });

    if (!product || !product.isAvailable) {
      cart.items.splice(itemIndex, 1);
      return this.saveCart(userId, cart);
    }

    if (dto.quantity > product.stock) {
      throw new BadRequestException(
        `Only ${product.stock} items available in stock`,
      );
    }

    const item = cart.items[itemIndex];
    if (item) {
      item.quantity = dto.quantity;
      item.stock = product.stock;
    }

    return this.saveCart(userId, cart);
  }

  async removeItem(userId: string, productId: string): Promise<CartData> {
    const cart = await this.getCart(userId);
    const itemIndex = cart.items.findIndex(
      (item) => item.productId === productId,
    );

    if (itemIndex < 0) {
      throw new NotFoundException('Item not found in cart');
    }

    cart.items.splice(itemIndex, 1);
    return this.saveCart(userId, cart);
  }

  async clearCart(userId: string): Promise<CartData> {
    const cartKey = CacheKey.cart(userId);
    await this.redis.del(cartKey);
    return this.createEmptyCart();
  }

  private async syncCartWithDb(
    userId: string,
    cart: CartData,
  ): Promise<CartData> {
    const productIds = cart.items.map((item) => item.productId);

    if (productIds.length === 0) {
      return cart;
    }

    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        name: true,
        price: true,
        discountPrice: true,
        stock: true,
        imageUrls: true,
        isAvailable: true,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    const updatedItems: CartItem[] = [];

    for (const item of cart.items) {
      const product = productMap.get(item.productId);

      if (!product || !product.isAvailable) {
        continue;
      }

      const price = product.discountPrice
        ? Number(product.discountPrice)
        : Number(product.price);

      updatedItems.push({
        productId: product.id,
        name: product.name,
        price,
        quantity: Math.min(item.quantity, product.stock),
        imageUrl: product.imageUrls[0] ?? '',
        stock: product.stock,
      });
    }

    const needsUpdate =
      updatedItems.length !== cart.items.length ||
      updatedItems.some((item, index) => {
        const originalItem = cart.items[index];
        return (
          !originalItem ||
          item.price !== originalItem.price ||
          item.quantity !== originalItem.quantity ||
          item.stock !== originalItem.stock
        );
      });

    if (needsUpdate) {
      cart.items = updatedItems;
      return this.saveCart(userId, cart);
    }

    return this.calculateCartTotals(cart);
  }

  private async saveCart(userId: string, cart: CartData): Promise<CartData> {
    const calculatedCart = this.calculateCartTotals(cart);
    calculatedCart.updatedAt = new Date().toISOString();

    const cartKey = CacheKey.cart(userId);
    await this.redis.setex(
      cartKey,
      CacheTTL.CART,
      JSON.stringify(calculatedCart),
    );

    return calculatedCart;
  }

  private calculateCartTotals(cart: CartData): CartData {
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalAmount = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    return cart;
  }

  private createEmptyCart(): CartData {
    return {
      items: [],
      totalItems: 0,
      totalAmount: 0,
      updatedAt: new Date().toISOString(),
    };
  }
}
