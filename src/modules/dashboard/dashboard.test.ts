import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import { getDashboard } from './dashboard.service.js';

describe('dashboard.service', () => {
  it('getDashboard is not implemented yet', () => {
    expect(() => getDashboard({ id: 'u1', roles: ['member'] })).toThrow(HttpError);
    try {
      getDashboard({ id: 'u1', roles: ['member'] });
    } catch (error) {
      expect((error as HttpError).status).toBe(501);
    }
  });
});
