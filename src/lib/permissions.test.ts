import { describe, expect, it } from 'vitest';

import { can } from './permissions.js';

describe('can', () => {
  it('allows any staff role for staff-only permissions', () => {
    expect(can(['admin'], 'approve')).toBe(true);
    expect(can(['super'], 'approve')).toBe(true);
    expect(can(['finance'], 'approve')).toBe(false);
  });

  it('allows every role for browse/participate/own_dues', () => {
    for (const permission of ['browse', 'participate', 'own_dues'] as const) {
      expect(can(['member'], permission)).toBe(true);
    }
  });

  it('restricts roles_settings to super only', () => {
    expect(can(['admin'], 'roles_settings')).toBe(false);
    expect(can(['super'], 'roles_settings')).toBe(true);
  });

  it('denies a user with no roles at all', () => {
    expect(can([], 'browse')).toBe(false);
  });
});
