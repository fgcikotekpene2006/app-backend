import { describe, expect, it } from 'vitest';

import { HttpError } from '../../lib/http-error.js';
import { addBusinessMedia, createBusiness, listBusinesses } from './businesses.service.js';

const viewer = { id: 'u1', roles: ['member'] as const };

describe('businesses.service', () => {
  it('every endpoint is not implemented yet', () => {
    expect(() => listBusinesses(viewer, {})).toThrow(HttpError);
    expect(() => createBusiness(viewer, { name: 'Shop', category: 'retail' })).toThrow(HttpError);
    expect(() => addBusinessMedia(viewer, 'b1', { storagePath: 'x.jpg' })).toThrow(HttpError);
  });
});
