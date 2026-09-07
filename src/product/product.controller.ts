import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common'
import { ProductService } from './product.service'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  // 创建商品
  @Post('add')
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto)
  }

  // 获取所有商品
  @Get()
  findAll(@Query() query: { pageNum: string, pageSize: string, categoryId: string, keyword: string }) {
    const pageNum = Number(query.pageNum) || 1
    const pageSize = Number(query.pageSize) || 10
    const categoryId = Number(query.categoryId)
    const keyword = query.keyword
    return this.productService.findAll(pageNum, pageSize, categoryId, keyword)
  }

  // 获取商品详情
  @Get('detail/:id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id)
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(+id, updateProductDto)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(+id)
  }
}
