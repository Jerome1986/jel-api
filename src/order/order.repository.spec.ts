import { OrderRepository } from './order.repository'
import { CreateOrderDto, OrderStatusDto, PaymentMethodDto } from './dto/create-order.dto'

describe('OrderRepository lifecycle times', () => {
  it('persists the requested status and converts lifecycle times to Date values', async () => {
    const create = jest.fn().mockResolvedValue({ id: 'order-id' })
    const repository = new OrderRepository({ order: { create } } as never)
    const dto = {
      actualPayment: '10.00',
      deductAmount: '0.00',
      mobile: '13800138000',
      nickname: 'tester',
      paymentMethod: PaymentMethodDto.wechat,
      status: OrderStatusDto.REFUNDED,
      totalCount: 1,
      totalPrice: '10.00',
      usedScore: 0,
      createdAt: '2026-09-01T10:00:00+08:00',
      paidAt: '2026-09-01T10:05:00+08:00',
      refundedAt: '2026-09-03T10:00:00+08:00'
    } as CreateOrderDto

    await repository.createOrder(dto)

    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        status: OrderStatusDto.REFUNDED,
        createdAt: new Date(dto.createdAt),
        paidAt: new Date(dto.paidAt!),
        refundedAt: new Date(dto.refundedAt!)
      })
    })
  })

  it('updates only supplied order fields and converts supplied dates', async () => {
    const update = jest.fn().mockResolvedValue({ id: 'order-id' })
    const repository = new OrderRepository({ order: { update } } as never)

    await repository.updateOrder('order-id', {
      status: OrderStatusDto.PAID,
      paidAt: '2026-09-01T10:05:00+08:00'
    })

    expect(update).toHaveBeenCalledWith({
      where: { id: 'order-id' },
      data: expect.objectContaining({
        status: OrderStatusDto.PAID,
        paidAt: new Date('2026-09-01T10:05:00+08:00')
      })
    })
  })
})
