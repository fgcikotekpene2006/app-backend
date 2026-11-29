import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import { createPayment, getDues } from './dues.service.js';

const viewer = { id: 'u1', roles: ['member'] as const };

describe('dues.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => getDues(viewer)).toThrow(HttpError);
    expect(() =>
      createPayment(viewer, { duesItemId: 'd1', amountKobo: '100000', bankRef: 'ref-1' }),
    ).toThrow(HttpError);
  });
});
