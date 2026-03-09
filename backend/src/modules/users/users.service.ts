import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminCreateUserDto } from './dto/admin-create-user.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { UserResponse, UserListResponse } from './interfaces/user-response.interface';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { AppConstant } from '../../common/constants/app.constant';
import { Role } from '../../common/enums/role.enum';

interface QueryUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role;
  isActive?: boolean;
}

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  address: true,
  avatarUrl: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string): Promise<UserResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserResponse> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: userSelect,
    });

    return user;
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isOldPasswordValid = await bcrypt.compare(
      dto.oldPassword,
      user.password,
    );
    if (!isOldPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedNewPassword = await bcrypt.hash(
      dto.newPassword,
      AppConstant.BCRYPT_ROUNDS,
    );

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });
  }

  // Admin methods
  async findAll(
    params: QueryUsersParams,
  ): Promise<PaginatedResult<UserListResponse>> {
    const {
      page = AppConstant.DEFAULT_PAGE,
      limit = AppConstant.DEFAULT_LIMIT,
      search,
      role,
      isActive,
    } = params;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: {
      OR?: { email?: { contains: string; mode: 'insensitive' }; fullName?: { contains: string; mode: 'insensitive' } }[];
      role?: string;
      isActive?: boolean;
    } = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          ...userSelect,
          _count: {
            select: {
              orders: true,
              reviews: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string): Promise<UserListResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        ...userSelect,
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async create(dto: AdminCreateUserDto): Promise<UserResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(
      dto.password,
      AppConstant.BCRYPT_ROUNDS,
    );

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        fullName: dto.fullName,
        phone: dto.phone,
        address: dto.address,
        role: dto.role ?? 'customer',
        isActive: dto.isActive ?? true,
      },
      select: userSelect,
    });

    return user;
  }

  async update(id: string, dto: AdminUpdateUserDto): Promise<UserResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: userSelect,
    });

    return user;
  }

  async toggleStatus(id: string): Promise<UserResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
      select: { isActive: true },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: !existingUser.isActive },
      select: userSelect,
    });

    return user;
  }

  async delete(id: string): Promise<void> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: { orders: true },
        },
      },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    if (existingUser._count.orders > 0) {
      throw new ConflictException(
        'Cannot delete user with existing orders',
      );
    }

    await this.prisma.user.delete({ where: { id } });
  }
}
