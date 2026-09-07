import { BadRequestException } from '@nestjs/common'
import { OrderService } from './order.service'
import { OrderStatusDto, PaymentMethodDto } from './dto/create-order.dto'

describe('OrderService lifecycle times', () => {
  const repo = { createOrder: jest.fn() }
  const prisma = { $transaction: jest.fn() }
  const service = new OrderService(repo as never, prisma as never)

  const order = {
    actualPayment: '10.00',
    deductAmount: '0.00',
    mobile: '13800138000',
    nickname: 'tester',
    paymentMethod: PaymentMethodDto.wechat,
    status: OrderStatusDto.COMPLETED,
    totalCount: 1,
    totalPrice: '10.00',
    usedScore: 0,
    createdAt: '2026-09-02T10:00:00+08:00',
    paidAt: '2026-09-01T10:00:00+08:00',
    shippedAt: '2026-09-03T10:00:00+08:00',
    completedAt: '2026-09-04T10:00:00+08:00'
  }

  it('rejects lifecycle times in the wrong order before opening a transaction', async () => {
    await expect(service.create(order)).rejects.toBeInstanceOf(BadRequestException)
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })

  it('updates scalar fields and replaces supplied relations in one transaction', async () => {
    const updateRepo = {
      findOne: jest.fn().mockResolvedValue({
        status: OrderStatusDto.PENDING,
        createdAt: new Date('2026-09-01T02:00:00.000Z'),
        paidAt: null,
        shippedAt: null,
        completedAt: null,
        cancelledAt: null,
        refundedAt: null
      }),
      updateOrder: jest.fn(),
      upsertOrderAddress: jest.fn(),
      deleteOrderProducts: jest.fn(),
      createOrderManyProduct: jest.fn()
    }
    const transaction = jest.fn(async callback => callback({ transaction: true }))
    const updateService = new OrderService(updateRepo as never, { $transaction: transaction } as never)
    const address = {
      name: '张三', mobile: '13800138000', province: '广东省', city: '深圳市', county: '南山区', detail: '科技园'
    }

    await expect(updateService.update('order-id', { nickname: '新昵称', address, products: [] }))
      .resolves.toEqual({ orderId: 'order-id' })
    expect(updateRepo.updateOrder).toHaveBeenCalledWith('order-id', expect.any(Object), { transaction: true })
    expect(updateRepo.upsertOrderAddress).toHaveBeenCalledWith({ orderId: 'order-id', ...address }, { transaction: true })
    expect(updateRepo.deleteOrderProducts).toHaveBeenCalledWith('order-id', { transaction: true })
    expect(updateRepo.createOrderManyProduct).not.toHaveBeenCalled()
  })

  it('rejects a status change when its required lifecycle times are missing', async () => {
    const updateRepo = {
      findOne: jest.fn().mockResolvedValue({
        status: OrderStatusDto.PENDING,
        createdAt: new Date('2026-09-01T02:00:00.000Z'),
        paidAt: null,
        shippedAt: null,
        completedAt: null,
        cancelledAt: null,
        refundedAt: null
      })
    }
    const transaction = jest.fn()
    const updateService = new OrderService(updateRepo as never, { $transaction: transaction } as never)

    await expect(updateService.update('order-id', { status: OrderStatusDto.COMPLETED }))
      .rejects.toBeInstanceOf(BadRequestException)
    expect(transaction).not.toHaveBeenCalled()
  })
})
