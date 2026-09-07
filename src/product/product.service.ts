import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductRepository } from './product.repository';

@Injectable()
export class ProductService {
  constructor(private repo: ProductRepository) { }

  // 创建商品
  async create(createProductDto: CreateProductDto) {
    return this.repo.create(createProductDto)
  }

  // 获取所有商品
  async findAll(pageNum: number, pageSize: number, categoryId: number, keyword: string) {
    const [list, total] = await this.repo.findAll(pageNum, pageSize, categoryId, keyword)

    return {
      list,
      total,
      pageNum,
      pageSize,
      totalPage: Math.ceil(total / pageSize)
    }
  }

  // 获取商品详情
  async findOne(id: number) {
    return this.repo.findOne(id)
  }

  // 更新商品
  async update(id: number, updateProductDto: UpdateProductDto) {
    return this.repo.update(id, updateProductDto)
  }

  // 删除商品
  async remove(id: number) {
    return this.repo.remove(id)
  }
}
