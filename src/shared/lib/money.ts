import { z } from 'zod';
const priceInput = z
  .string()
  .trim()
  .max(20)
  .regex(/^\d+(?:\.\d{1,2})?$/);
export function parsePriceMinor(input: string): number {
  const value = priceInput.parse(input),
    [whole = '0', fraction = ''] = value.split('.');
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (cents > BigInt(Number.MAX_SAFE_INTEGER))
    throw new Error('Amount exceeds safe integer range');
  return Number(cents);
}
export function formatPriceMinor(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0)
    throw new Error('Invalid minor-unit amount');
  return (
    '$' +
    (BigInt(value) / 100n).toString() +
    '.' +
    (BigInt(value) % 100n).toString().padStart(2, '0')
  );
}
