import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

@Injectable()
export class ProductRepository {
  constructor(private prisma: PrismaService) { }

  // 创建商品
  create(createProductDto: CreateProductDto) {
    return this.prisma.product.create({ data: createProductDto })
  }

  // 获取所有商品
  async findAll(pageNum: number, pageSize: number, categoryId: number, keyword: string) {
    let where: any = {}
    if (categoryId) where.categoryId = categoryId
    if (keyword) where.OR = [
      { name: { contains: keyword } },
      { skuNo: { contains: keyword } }
    ]
    return await Promise.all([
      this.prisma.product.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.product.count({ where })
    ])
  }

  // 获取商品详情
  findOne(id: number) {
    return this.prisma.product.findUnique({
      where: { id }
    })
  }

  // 更新商品
  update(id: number, updateProductDto: UpdateProductDto) {
    return this.prisma.product.update({
      where: { id },
      data: updateProductDto
    })
  }

  // 删除商品
  remove(id: number) {
    return this.prisma.product.delete({
      where: { id }
    })
  }
}