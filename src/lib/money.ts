// Amounts are integer kobo (bigint in Postgres, string over the wire) —
// never floats, to avoid rounding drift on money.

// `JSON.stringify` has no native BigInt support; every *_kobo field must
// serialize as a string, so teach BigInt to do that globally, once.
declare global {
  interface BigInt {
    toJSON(): string;
  }
}
BigInt.prototype.toJSON = function toJSON(this: bigint) {
  return this.toString();
};

export function koboToNaira(kobo: bigint): number {
  return Number(kobo) / 100;
}

export function nairaToKobo(naira: number): bigint {
  if (!Number.isFinite(naira)) {
    throw new RangeError('naira amount must be finite');
  }
  return BigInt(Math.round(naira * 100));
}

export function formatKobo(kobo: bigint): string {
  return kobo.toString();
}

export function parseKobo(value: string): bigint {
  if (!/^-?\d+$/.test(value)) {
    throw new RangeError(`invalid kobo amount: ${value}`);
  }
  return BigInt(value);
}
