import { describe, expect, it } from 'vitest';

import { applyVisibility, type VisibleProfile } from './privacy.js';

const profile: VisibleProfile = {
  id: 'member-1',
  email: 'member@example.org',
  phone: '+2340000000',
  city: 'Lagos',
  profession: 'Engineer',
  emailVisibility: 'members',
  phoneVisibility: 'hidden',
  cityVisibility: 'members',
  professionVisibility: 'hidden',
};

describe('applyVisibility', () => {
  it('removes fields whose visibility is hidden for another member', () => {
    const viewer = { id: 'viewer-1', roles: ['member'] as const };
    const result = applyVisibility(profile, viewer);
    expect(result).not.toHaveProperty('phone');
    expect(result).not.toHaveProperty('profession');
    expect(result).toHaveProperty('email', 'member@example.org');
    expect(result).toHaveProperty('city', 'Lagos');
  });

  it('never redacts fields for the profile owner', () => {
    const viewer = { id: 'member-1', roles: ['member'] as const };
    const result = applyVisibility(profile, viewer);
    expect(result).toEqual(profile);
  });

  it('never redacts fields for staff holding the approve permission', () => {
    const viewer = { id: 'admin-1', roles: ['admin'] as const };
    const result = applyVisibility(profile, viewer);
    expect(result).toEqual(profile);
  });

  it('finance-only staff without approve still get the redacted view', () => {
    const viewer = { id: 'finance-1', roles: ['finance'] as const };
    const result = applyVisibility(profile, viewer);
    expect(result).not.toHaveProperty('phone');
  });
});
