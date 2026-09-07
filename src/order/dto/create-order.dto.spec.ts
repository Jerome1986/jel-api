import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import { CreateOrderDto, OrderStatusDto, PaymentMethodDto } from './create-order.dto'

const baseOrder = {
  actualPayment: '10.00',
  deductAmount: '0.00',
  mobile: '13800138000',
  nickname: 'tester',
  paymentMethod: PaymentMethodDto.wechat,
  status: OrderStatusDto.PENDING,
  totalCount: 1,
  totalPrice: '10.00',
  usedScore: 0,
  createdAt: '2026-09-01T10:00:00+08:00'
}

describe('CreateOrderDto lifecycle times', () => {
  it.each([
    [OrderStatusDto.PENDING, {}],
    [OrderStatusDto.PAID, { paidAt: '2026-09-01T10:05:00+08:00' }],
    [OrderStatusDto.PROCESSING, { paidAt: '2026-09-01T10:05:00+08:00' }],
    [OrderStatusDto.SHIPPED, {
      paidAt: '2026-09-01T10:05:00+08:00',
      shippedAt: '2026-09-02T09:00:00+08:00'
    }],
    [OrderStatusDto.COMPLETED, {
      paidAt: '2026-09-01T10:05:00+08:00',
      shippedAt: '2026-09-02T09:00:00+08:00',
      completedAt: '2026-09-04T18:00:00+08:00'
    }],
    [OrderStatusDto.CANCELLED, { cancelledAt: '2026-09-01T11:00:00+08:00' }],
    [OrderStatusDto.REFUNDED, {
      paidAt: '2026-09-01T10:05:00+08:00',
      refundedAt: '2026-09-03T10:00:00+08:00'
    }]
  ])('accepts the required time combination for %s', async (status, times) => {
    const dto = plainToInstance(CreateOrderDto, { ...baseOrder, status, ...times })
    expect(await validate(dto)).toHaveLength(0)
  })

  it('rejects a missing status-dependent time', async () => {
    const dto = plainToInstance(CreateOrderDto, { ...baseOrder, status: OrderStatusDto.COMPLETED })
    const properties = (await validate(dto)).map(error => error.property)
    expect(properties).toEqual(expect.arrayContaining(['paidAt', 'shippedAt', 'completedAt']))
  })

  it('rejects a time without a timezone', async () => {
    const dto = plainToInstance(CreateOrderDto, { ...baseOrder, createdAt: '2026-09-01T10:00:00' })
    const properties = (await validate(dto)).map(error => error.property)
    expect(properties).toContain('createdAt')
  })
})
