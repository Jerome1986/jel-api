import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto, OrderStatusDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) { }

  @Post('add')
  async create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto)
  }

  @Get()
  async findAll(@Query() query: { pageNum: string, pageSize: string, keyword: string, status: OrderStatusDto }) {
    const pageNum = Number(query.pageNum) || 1
    const pageSize = Number(query.pageSize) || 10
    const keyword = query.keyword
    const status = query.status
    return this.orderService.findAll(pageNum, pageSize, keyword, status)
  }

  // 获取订单详情
  @Get('detail/:id')
  async findOne(@Param('id') id: string) {
    return this.orderService.findOne(id)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.orderService.update(id, updateOrderDto)
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.orderService.remove(id)
  }
}
