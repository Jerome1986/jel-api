import { Type } from "class-transformer"
import { IsEnum, IsInt, IsISO8601, IsNumber, IsOptional, IsString, Matches, ValidateIf } from "class-validator"

export enum PaymentMethodDto {
  wechat = "wechat",
  alipay = "alipay",
  balance = "balance"
}

export class Address {
  name: string;
  mobile: string;
  province: string;
  city: string;
  county: string;
  detail: string;
}

export class AddressWithOrderId extends Address {
  orderId: string
}

export enum OrderStatusDto {
  PENDING = "PENDING",
  PAID = "PAID",
  SHIPPED = "SHIPPED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  PROCESSING = "PROCESSING",
  REFUNDED = "REFUNDED"
}

export class OrderProductItem {
  image: string
  name: string
  price: string
  productId: number
  quantity: number
}

export class OrderProductItemWithOrderId extends OrderProductItem {
  orderId: string
}

const PAID_STATUSES = [
  OrderStatusDto.PAID,
  OrderStatusDto.PROCESSING,
  OrderStatusDto.SHIPPED,
  OrderStatusDto.COMPLETED,
  OrderStatusDto.REFUNDED
]

const SHIPPED_STATUSES = [OrderStatusDto.SHIPPED, OrderStatusDto.COMPLETED]
const TIMEZONE_SUFFIX = /(Z|[+-]\d{2}:\d{2})$/i

export class CreateOrderDto {
  @IsString()
  actualPayment: string

  @Type(() => Address)
  @IsOptional()
  address: Address

  @IsString()
  @IsOptional()
  cancelReason: string

  @IsString()
  deductAmount: string

  @IsString()
  mobile: string

  @IsString()
  nickname: string

  @IsEnum(PaymentMethodDto)
  paymentMethod: PaymentMethodDto

  @Type(() => OrderProductItem)
  @IsOptional()
  products: OrderProductItem[]

  @IsString()
  @IsOptional()
  remark: string

  @IsEnum(OrderStatusDto)
  status: OrderStatusDto

  @IsInt()
  totalCount: number

  @IsString()
  totalPrice: string

  @IsNumber()
  usedScore: number

  @IsISO8601({ strict: true })
  @Matches(TIMEZONE_SUFFIX, { message: 'createdAt must include a timezone' })
  createdAt: string

  @ValidateIf(order => PAID_STATUSES.includes(order.status) || order.paidAt !== undefined)
  @IsISO8601({ strict: true })
  @Matches(TIMEZONE_SUFFIX, { message: 'paidAt must include a timezone' })
  paidAt?: string

  @ValidateIf(order => SHIPPED_STATUSES.includes(order.status) || order.shippedAt !== undefined)
  @IsISO8601({ strict: true })
  @Matches(TIMEZONE_SUFFIX, { message: 'shippedAt must include a timezone' })
  shippedAt?: string

  @ValidateIf(order => order.status === OrderStatusDto.COMPLETED || order.completedAt !== undefined)
  @IsISO8601({ strict: true })
  @Matches(TIMEZONE_SUFFIX, { message: 'completedAt must include a timezone' })
  completedAt?: string

  @ValidateIf(order => order.status === OrderStatusDto.CANCELLED || order.cancelledAt !== undefined)
  @IsISO8601({ strict: true })
  @Matches(TIMEZONE_SUFFIX, { message: 'cancelledAt must include a timezone' })
  cancelledAt?: string

  @ValidateIf(order => order.status === OrderStatusDto.REFUNDED || order.refundedAt !== undefined)
  @IsISO8601({ strict: true })
  @Matches(TIMEZONE_SUFFIX, { message: 'refundedAt must include a timezone' })
  refundedAt?: string
}
