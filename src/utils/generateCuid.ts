export function generateCuid(prefix = "c"): string {
  const timestamp = Date.now().toString(36);
  const random1 = Math.random().toString(36).slice(2, 6);
  const random2 = Math.random().toString(36).slice(2, 6);
  return prefix + timestamp + random1 + random2;
}