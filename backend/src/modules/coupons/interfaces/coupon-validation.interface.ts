export interface CouponValidationResult {
  isValid: boolean;
  couponId: string;
  code: string;
  discountType: string;
  discountValue: number;
  discountAmount: number;
  finalAmount: number;
}
