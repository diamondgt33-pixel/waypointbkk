// Rounds to the nearest 10 THB and formats with a ฿ prefix + thousands separators,
// matching the prototype's formatPrice() exactly.
export function formatPrice(thb: number): string {
  const rounded = Math.round(thb / 10) * 10;
  return "฿" + rounded.toLocaleString("en-US");
}
