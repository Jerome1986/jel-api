import { BadRequestException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto, OrderStatusDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderRepository } from './order.repository';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class OrderService {
  constructor(
    private repo: OrderRepository,
    private prisma: PrismaService
  ) { }

  // 创建订单
  async create(createOrderDto: CreateOrderDto) {
    this.validateOrderTimes(createOrderDto)

    try {
      const orderId = await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        console.log('打印参数', createOrderDto)

        // 1.创建订单
        const order = await this.repo.createOrder(createOrderDto, tx)
        // 2.创建订单商品
        const products = createOrderDto.products?.map(pro => ({
          orderId: order.id,
          ...pro
        }))
        await this.repo.createOrderManyProduct(products, tx)
        // 3.创建订单地址
        const address = { orderId: order.id, ...createOrderDto.address }
        await this.repo.createOrderAddress(address, tx)

        return order.id
      })
      return {
        orderId
      }
    } catch (err) {
      console.error(err)
      throw new BadRequestException('新增订单失败')
    }
  }

  private validateOrderTimes(order: Pick<CreateOrderDto, 'status' | 'createdAt' | 'paidAt' | 'shippedAt' | 'completedAt' | 'cancelledAt' | 'refundedAt'>) {
    const requiredTimes: Partial<Record<OrderStatusDto, Array<keyof typeof order>>> = {
      [OrderStatusDto.PAID]: ['paidAt'],
      [OrderStatusDto.PROCESSING]: ['paidAt'],
      [OrderStatusDto.SHIPPED]: ['paidAt', 'shippedAt'],
      [OrderStatusDto.COMPLETED]: ['paidAt', 'shippedAt', 'completedAt'],
      [OrderStatusDto.CANCELLED]: ['cancelledAt'],
      [OrderStatusDto.REFUNDED]: ['paidAt', 'refundedAt']
    }

    for (const field of requiredTimes[order.status] ?? []) {
      if (!order[field]) throw new BadRequestException(`${field} is required when status is ${order.status}`)
    }

    const lifecycleTimes = [
      ['createdAt', order.createdAt],
      ['paidAt', order.paidAt],
      ['shippedAt', order.shippedAt],
      ['completedAt', order.completedAt]
    ] as const

    const suppliedTimes: Array<readonly [string, string]> = []
    for (const [name, value] of lifecycleTimes) {
      if (value) suppliedTimes.push([name, value])
    }
    for (let index = 1; index < suppliedTimes.length; index++) {
      const [previousName, previousValue] = suppliedTimes[index - 1]
      const [currentName, currentValue] = suppliedTimes[index]
      if (new Date(currentValue).getTime() < new Date(previousValue).getTime()) {
        throw new BadRequestException(`${currentName} cannot be earlier than ${previousName}`)
      }
    }

    if (order.cancelledAt && new Date(order.cancelledAt).getTime() < new Date(order.createdAt).getTime()) {
      throw new BadRequestException('cancelledAt cannot be earlier than createdAt')
    }

    if (order.refundedAt && order.paidAt && new Date(order.refundedAt).getTime() < new Date(order.paidAt).getTime()) {
      throw new BadRequestException('refundedAt cannot be earlier than paidAt')
    }
  }

  async findAll(pageNum: number, pageSize: number, keyword: string, status: OrderStatusDto) {
    const [list, total] = await this.repo.findAll(pageNum, pageSize, keyword, status)

    return {
      list,
      total,
      pageNum,
      pageSize,
      totalPage: Math.ceil(total / pageSize)
    }
  }

  async findOne(id: string) {
    return this.repo.findOne(id)
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    try {
      const existingOrder = await this.repo.findOne(id)
      if (!existingOrder) throw new NotFoundException('订单不存在')

      const mergedTimes = {
        status: updateOrderDto.status ?? existingOrder.status as OrderStatusDto,
        createdAt: updateOrderDto.createdAt ?? existingOrder.createdAt.toISOString(),
        paidAt: updateOrderDto.paidAt ?? existingOrder.paidAt?.toISOString(),
        shippedAt: updateOrderDto.shippedAt ?? existingOrder.shippedAt?.toISOString(),
        completedAt: updateOrderDto.completedAt ?? existingOrder.completedAt?.toISOString(),
        cancelledAt: updateOrderDto.cancelledAt ?? existingOrder.cancelledAt?.toISOString(),
        refundedAt: updateOrderDto.refundedAt ?? existingOrder.refundedAt?.toISOString()
      }
      this.validateOrderTimes(mergedTimes)

      await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        await this.repo.updateOrder(id, updateOrderDto, tx)

        if (updateOrderDto.address) {
          await this.repo.upsertOrderAddress({ orderId: id, ...updateOrderDto.address }, tx)
        }

        if (updateOrderDto.products) {
          await this.repo.deleteOrderProducts(id, tx)
          if (updateOrderDto.products.length > 0) {
            const products = updateOrderDto.products.map(product => ({ orderId: id, ...product }))
            await this.repo.createOrderManyProduct(products, tx)
          }
        }
      })

      return { orderId: id }
    } catch (err) {
      if (err instanceof HttpException) throw err
      console.error(err)
      throw new BadRequestException('编辑订单失败')
    }
  }

  async remove(id: string) {
    return this.repo.remove(id)
  }
}
