import { Controller, Post, Body } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { ValidateCouponDto } from './dto/validate-coupon.dto';
import { CouponValidationResult } from './interfaces/coupon-validation.interface';

@ApiTags('Customer - Coupons')
@ApiBearerAuth()
@Controller('customer/coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post('validate')
  @ApiOperation({ summary: 'Validate coupon code' })
  @ApiResponse({ status: 200, description: 'Coupon validation result' })
  @ApiResponse({ status: 400, description: 'Invalid coupon' })
  async validate(
    @Body() dto: ValidateCouponDto,
  ): Promise<CouponValidationResult> {
    return this.couponsService.validate(dto);
  }
}
