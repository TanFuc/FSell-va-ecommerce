import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import {
  ReviewResponse,
  ReviewWithUser,
  ReviewWithProduct,
} from './interfaces/review-response.interface';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { AppConstant } from '../../common/constants/app.constant';

interface QueryReviewsParams {
  page?: number;
  limit?: number;
  isApproved?: boolean;
  productId?: string;
  userId?: string;
}

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto): Promise<ReviewResponse> {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const existingReview = await this.prisma.review.findUnique({
      where: {
        userId_productId: {
          userId,
          productId: dto.productId,
        },
      },
    });

    if (existingReview) {
      throw new ConflictException('You have already reviewed this product');
    }

    const hasDeliveredOrder = await this.prisma.order.findFirst({
      where: {
        userId,
        status: 'delivered',
        items: {
          some: {
            productId: dto.productId,
          },
        },
      },
    });

    if (!hasDeliveredOrder) {
      throw new ForbiddenException(
        'You can only review products from delivered orders',
      );
    }

    const review = await this.prisma.review.create({
      data: {
        userId,
        productId: dto.productId,
        rating: dto.rating,
        comment: dto.comment,
        imageUrls: dto.imageUrls ?? [],
        isApproved: false,
      },
    });

    return review;
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateReviewDto,
  ): Promise<ReviewResponse> {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    const updatedReview = await this.prisma.review.update({
      where: { id },
      data: {
        ...dto,
        isApproved: false,
      },
    });

    return updatedReview;
  }

  async delete(userId: string, id: string): Promise<void> {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.prisma.review.delete({ where: { id } });
  }

  async findByProduct(
    productId: string,
    page: number = AppConstant.DEFAULT_PAGE,
    limit: number = AppConstant.DEFAULT_LIMIT,
  ): Promise<PaginatedResult<ReviewWithUser>> {
    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: Prisma.ReviewWhereInput = {
      productId,
      isApproved: true,
    };

    const [reviews, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        skip,
        take,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      data: reviews,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  // Admin methods
  async findAll(
    params: QueryReviewsParams,
  ): Promise<PaginatedResult<ReviewWithProduct>> {
    const {
      page = AppConstant.DEFAULT_PAGE,
      limit = AppConstant.DEFAULT_LIMIT,
      isApproved,
      productId,
      userId,
    } = params;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: Prisma.ReviewWhereInput = {};

    if (isApproved !== undefined) {
      where.isApproved = isApproved;
    }

    if (productId) {
      where.productId = productId;
    }

    if (userId) {
      where.userId = userId;
    }

    const [reviews, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        skip,
        take,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      data: reviews,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async toggleApproval(id: string): Promise<ReviewWithProduct> {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const updatedReview = await this.prisma.review.update({
      where: { id },
      data: { isApproved: !review.isApproved },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    return updatedReview;
  }

  async adminDelete(id: string): Promise<void> {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    await this.prisma.review.delete({ where: { id } });
  }
}
