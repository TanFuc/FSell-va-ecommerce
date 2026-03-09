import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { ReviewWithProduct } from './interfaces/review-response.interface';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('Admin - Reviews')
@ApiBearerAuth()
@Controller('admin/reviews')
@Roles(Role.ADMIN)
export class AdminReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all reviews with filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'isApproved', required: false, type: Boolean })
  @ApiQuery({ name: 'productId', required: false, type: String })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Reviews retrieved successfully' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isApproved') isApproved?: boolean,
    @Query('productId') productId?: string,
    @Query('userId') userId?: string,
  ): Promise<PaginatedResult<ReviewWithProduct>> {
    return this.reviewsService.findAll({
      page,
      limit,
      isApproved,
      productId,
      userId,
    });
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Toggle review approval status' })
  @ApiResponse({ status: 200, description: 'Review approval toggled' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  async toggleApproval(@Param('id') id: string): Promise<ReviewWithProduct> {
    return this.reviewsService.toggleApproval(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete review' })
  @ApiResponse({ status: 200, description: 'Review deleted successfully' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    await this.reviewsService.adminDelete(id);
    return { message: 'Review deleted successfully' };
  }
}
