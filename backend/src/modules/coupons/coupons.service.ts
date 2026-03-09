import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { ValidateCouponDto } from './dto/validate-coupon.dto';
import { CouponValidationResult } from './interfaces/coupon-validation.interface';
import { Coupon } from '@prisma/client';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  async validate(dto: ValidateCouponDto): Promise<CouponValidationResult> {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: dto.code.toUpperCase() },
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
    if (dto.orderAmount < minOrderAmount) {
      throw new BadRequestException(
        `Minimum order amount is ${minOrderAmount}`,
      );
    }

    const discountValue = Number(coupon.discountValue);
    let discountAmount: number;

    if (coupon.discountType === 'percentage') {
      discountAmount = (dto.orderAmount * discountValue) / 100;
    } else {
      discountAmount = discountValue;
    }

    discountAmount = Math.min(discountAmount, dto.orderAmount);
    const finalAmount = dto.orderAmount - discountAmount;

    return {
      isValid: true,
      couponId: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue,
      discountAmount,
      finalAmount,
    };
  }

  async findAll(isActive?: boolean): Promise<Coupon[]> {
    const where = isActive !== undefined ? { isActive } : {};

    return this.prisma.coupon.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<Coupon> {
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    return coupon;
  }

  async create(dto: CreateCouponDto): Promise<Coupon> {
    const code = dto.code.toUpperCase();

    const existing = await this.prisma.coupon.findUnique({
      where: { code },
    });

    if (existing) {
      throw new ConflictException('Coupon code already exists');
    }

    return this.prisma.coupon.create({
      data: {
        code,
        description: dto.description,
        discountType: dto.discountType,
        discountValue: dto.discountValue,
        minOrderAmount: dto.minOrderAmount ?? 0,
        maxUsage: dto.maxUsage,
        isActive: dto.isActive ?? true,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      },
    });
  }

  async update(id: string, dto: UpdateCouponDto): Promise<Coupon> {
    const existing = await this.prisma.coupon.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Coupon not found');
    }

    if (dto.code && dto.code !== existing.code) {
      const code = dto.code.toUpperCase();
      const codeExists = await this.prisma.coupon.findFirst({
        where: { code, id: { not: id } },
      });

      if (codeExists) {
        throw new ConflictException('Coupon code already exists');
      }

      dto.code = code;
    }

    return this.prisma.coupon.update({
      where: { id },
      data: {
        ...dto,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
    });
  }

  async delete(id: string): Promise<void> {
    const existing = await this.prisma.coupon.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Coupon not found');
    }

    await this.prisma.coupon.delete({ where: { id } });
  }
}
