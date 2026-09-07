import { IsEnum, IsInt, IsOptional, IsString } from "class-validator"

// 通用激活/禁用状态
enum CommonStatusDto {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE"
}

enum ProductShowTypeDto {
  USER = "USER",
  MANAGER = "MANAGER",
  VIP = "VIP",
  BOTH = "BOTH"
}
enum ProductHotTypeDto {
  ENABLE = "ENABLE",
  DISABLE = "DISABLE"
}

export class CreateProductDto {
  @IsString()
  name: string

  @IsString()
  skuNo: string

  @IsString()
  dec: string

  @IsString()
  cover: string

  @IsInt()
  lookNum: number

  @IsEnum(CommonStatusDto)
  status: CommonStatusDto

  @IsEnum(ProductHotTypeDto)
  hot: ProductHotTypeDto

  @IsEnum(ProductShowTypeDto)
  type: ProductShowTypeDto

  @IsString()
  price: string

  @IsInt()
  categoryId: number

  @IsString()
  @IsOptional()
  categoryName: string
}
