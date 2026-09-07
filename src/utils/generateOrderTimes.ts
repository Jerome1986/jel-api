// 生成 固定顺序 的 支付/发货/完成 时间
export function generateOrderTimes() {
  const MINUTE_MS = 60 * 1000;
  const DAY_MS = 24 * 60 * MINUTE_MS;

  const now = Date.now();
  const orderAt = now - 4 * DAY_MS;

  const paidAt = new Date(orderAt + 5 * MINUTE_MS);
  const shippedAt = new Date(now - 3 * DAY_MS);
  const completedAt = new Date(now - DAY_MS);

  return { paidAt, shippedAt, completedAt };
}
