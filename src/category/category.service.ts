import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryRepository } from './category.repository';

@Injectable()
export class CategoryService {
  constructor(private repo: CategoryRepository) { }

  // 新建分类
  create(createCategoryDto: CreateCategoryDto) {
    return this.repo.create(createCategoryDto)
  }

  // 获取所有分类
  async findAll(pageNum: number, pageSize: number) {
    const [list, total] = await this.repo.findAll(pageNum, pageSize)

    return {
      list,
      total,
      pageNum,
      pageSize,
      totalPage: Math.ceil(total / pageSize)
    }
  }

  // 更新分类
  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    return this.repo.update(id, updateCategoryDto)
  }

  // 删除分类
  async remove(id: number) {
    const category = await this.repo.remove(id)
    return {
      id: category.id
    }
  }
}
