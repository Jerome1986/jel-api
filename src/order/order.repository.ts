import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { AddressWithOrderId, CreateOrderDto, OrderProductItemWithOrderId, OrderStatusDto } from "./dto/create-order.dto";
import { generateOrderNo } from "src/utils/generateOrderNo";
import { generateCuid } from "src/utils/generateCuid";
import { Prisma } from "@prisma/client";
import { UpdateOrderDto } from "./dto/update-order.dto";

@Injectable()
export class OrderRepository {
  constructor(private prisma: PrismaService) { }

  // 创建订单
  createOrder(createOrderDto: CreateOrderDto, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma
    return db.order.create({
      data: {
        outTradeNo: generateOrderNo('PRO'),
        status: createOrderDto.status,
        openid: generateCuid('o'),
        nickname: createOrderDto.nickname,
        mobile: createOrderDto.mobile,
        totalCount: createOrderDto.totalCount,
        totalPrice: createOrderDto.totalPrice,
        deductAmount: createOrderDto.deductAmount,
        actualPayment: createOrderDto.actualPayment,
        usedScore: createOrderDto.usedScore,
        paymentMethod: createOrderDto.paymentMethod,
        remark: createOrderDto.remark,
        cancelReason: createOrderDto.cancelReason,
        createdAt: new Date(createOrderDto.createdAt),
        paidAt: createOrderDto.paidAt ? new Date(createOrderDto.paidAt) : undefined,
        shippedAt: createOrderDto.shippedAt ? new Date(createOrderDto.shippedAt) : undefined,
        completedAt: createOrderDto.completedAt ? new Date(createOrderDto.completedAt) : undefined,
        cancelledAt: createOrderDto.cancelledAt ? new Date(createOrderDto.cancelledAt) : undefined,
        refundedAt: createOrderDto.refundedAt ? new Date(createOrderDto.refundedAt) : undefined
      }
    })
  }

  // 批量创建订单商品
  createOrderManyProduct(products: OrderProductItemWithOrderId[], tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma
    return db.orderProduct.createMany({ data: products })
  }

  // 创建订单收货地址
  createOrderAddress(address: AddressWithOrderId, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma
    return db.orderAddress.create({ data: address })
  }

  updateOrder(id: string, updateOrderDto: UpdateOrderDto, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma
    const { address, products, createdAt, paidAt, shippedAt, completedAt, cancelledAt, refundedAt, ...data } = updateOrderDto

    return db.order.update({
      where: { id },
      data: {
        ...data,
        createdAt: createdAt ? new Date(createdAt) : undefined,
        paidAt: paidAt ? new Date(paidAt) : undefined,
        shippedAt: shippedAt ? new Date(shippedAt) : undefined,
        completedAt: completedAt ? new Date(completedAt) : undefined,
        cancelledAt: cancelledAt ? new Date(cancelledAt) : undefined,
        refundedAt: refundedAt ? new Date(refundedAt) : undefined
      }
    })
  }

  upsertOrderAddress(address: AddressWithOrderId, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma
    const { orderId, ...data } = address
    return db.orderAddress.upsert({
      where: { orderId },
      create: address,
      update: data
    })
  }

  deleteOrderProducts(orderId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma
    return db.orderProduct.deleteMany({ where: { orderId } })
  }

  // 获取所有订单
  async findAll(pageNum: number, pageSize: number, keyword: string, status: OrderStatusDto) {
    let where: any = {}
    if (status) where.status = status

    if (keyword) where.OR = [
      { outTradeNo: { contains: keyword } },
      { mobile: { contains: keyword } },
      { nickname: { contains: keyword } }
    ]

    return await Promise.all([
      this.prisma.order.findMany({
        where,
        skip: (pageNum - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.order.count({ where })
    ])
  }

  // 查看详情
  findOne(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: { products: true, address: true }
    })
  }

  // 删除订单
  remove(id: string) {
    return this.prisma.order.delete({ where: { id } })
  }
}
