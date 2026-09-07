import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Injectable()
export class CategoryRepository {
  constructor(private prisma: PrismaService) { }

  // 新建分类
  create(createCategoryDto: CreateCategoryDto) {
    return this.prisma.category.create({ data: createCategoryDto })
  }
  // 获取所有分类
  async findAll(pageNum: number, pageSize: number) {
    return await Promise.all([
      this.prisma.category.findMany({
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.category.count()
    ])
  }

  // 更新分类
  update(id: number, updateCategoryDto: UpdateCategoryDto) {
    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto
    })
  }

  // 删除分类
  remove(id: number) {
    return this.prisma.category.delete({ where: { id } })
  }
}