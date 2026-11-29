import { afterEach, describe, expect, it, vi } from 'vitest';

const findApprovedBusinesses = vi.fn();
const findBusinessById = vi.fn();
const createBusinessRepo = vi.fn();
const addBusinessMediaRepo = vi.fn();

vi.mock('./businesses.repository.js', () => ({
  findApprovedBusinesses,
  findBusinessById,
  createBusiness: createBusinessRepo,
  addBusinessMedia: addBusinessMediaRepo,
}));

const { addBusinessMedia, createBusiness, listBusinesses } =
  await import('./businesses.service.js');

const owner = { id: 'owner-1', roles: ['member'] as const };
const stranger = { id: 'stranger-1', roles: ['member'] as const };
const staff = { id: 'staff-1', roles: ['admin'] as const };

afterEach(() => {
  vi.clearAllMocks();
});

describe('listBusinesses', () => {
  it('caches per category', async () => {
    findApprovedBusinesses.mockResolvedValue([]);
    await listBusinesses(owner, {});
    await listBusinesses(owner, {});
    await listBusinesses(owner, { category: 'tech' });
    expect(findApprovedBusinesses).toHaveBeenCalledTimes(2);
  });
});

describe('createBusiness', () => {
  it('creates a business owned by the viewer', async () => {
    createBusinessRepo.mockResolvedValue({
      id: 'b1',
      name: 'Shop',
      category: 'retail',
      status: 'pending',
    });
    const result = await createBusiness(owner, { name: 'Shop', category: 'retail' });
    expect(createBusinessRepo).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: 'owner-1', name: 'Shop' }),
    );
    expect(result.status).toBe('pending');
  });
});

describe('addBusinessMedia', () => {
  it('404s a business that does not exist', async () => {
    findBusinessById.mockResolvedValue(null);
    await expect(addBusinessMedia(owner, 'ghost', { storagePath: 'x.jpg' })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('403s a member who is neither the owner nor staff', async () => {
    findBusinessById.mockResolvedValue({ id: 'b1', ownerId: 'owner-1' });
    await expect(addBusinessMedia(stranger, 'b1', { storagePath: 'x.jpg' })).rejects.toMatchObject({
      status: 403,
    });
    expect(addBusinessMediaRepo).not.toHaveBeenCalled();
  });

  it('allows the owner to add media', async () => {
    findBusinessById.mockResolvedValue({ id: 'b1', ownerId: 'owner-1' });
    addBusinessMediaRepo.mockResolvedValue({
      id: 'm1',
      businessId: 'b1',
      storagePath: 'x.jpg',
      caption: null,
    });
    await addBusinessMedia(owner, 'b1', { storagePath: 'x.jpg' });
    expect(addBusinessMediaRepo).toHaveBeenCalledWith('b1', 'x.jpg', null);
  });

  it('allows staff with the approve permission to add media even if not the owner', async () => {
    findBusinessById.mockResolvedValue({ id: 'b1', ownerId: 'owner-1' });
    addBusinessMediaRepo.mockResolvedValue({
      id: 'm2',
      businessId: 'b1',
      storagePath: 'y.jpg',
      caption: null,
    });
    await addBusinessMedia(staff, 'b1', { storagePath: 'y.jpg' });
    expect(addBusinessMediaRepo).toHaveBeenCalled();
  });
});
