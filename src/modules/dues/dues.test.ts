import { afterEach, describe, expect, it, vi } from 'vitest';

const findProfileCohortId = vi.fn();
const findApplicableDuesItems = vi.fn();
const findDuesItemById = vi.fn();
const findPaymentHistory = vi.fn();
const createPaymentRepo = vi.fn();

vi.mock('./dues.repository.js', () => ({
  findProfileCohortId,
  findApplicableDuesItems,
  findDuesItemById,
  findPaymentHistory,
  createPayment: createPaymentRepo,
}));

const { createPayment, getDues } = await import('./dues.service.js');

const viewer = { id: 'viewer-1', roles: ['member'] as const };

afterEach(() => {
  vi.clearAllMocks();
});

describe('getDues', () => {
  it('shapes kobo amounts as strings and includes payment history', async () => {
    findProfileCohortId.mockResolvedValue({ cohortId: 'cohort-1' });
    findApplicableDuesItems.mockResolvedValue([
      { id: 'd1', label: '2026 Dues', kind: 'annual', amountKobo: 1_000_000n },
    ]);
    findPaymentHistory.mockResolvedValue([
      { id: 'p1', amountKobo: 1_000_000n, status: 'confirmed' },
    ]);

    const result = await getDues(viewer);

    expect(findApplicableDuesItems).toHaveBeenCalledWith('cohort-1');
    expect(result.items[0]).toMatchObject({ id: 'd1', amountKobo: '1000000' });
    expect(result.history[0]).toMatchObject({ id: 'p1', amountKobo: '1000000' });
  });
});

describe('createPayment', () => {
  it('404s a dues item that does not exist', async () => {
    findDuesItemById.mockResolvedValue(null);
    await expect(
      createPayment(viewer, { duesItemId: 'ghost', amountKobo: '1000', bankRef: 'ref-1' }),
    ).rejects.toMatchObject({ status: 404 });
    expect(createPaymentRepo).not.toHaveBeenCalled();
  });

  it('parses the kobo amount to bigint and records the payment as pending', async () => {
    findDuesItemById.mockResolvedValue({ id: 'd1' });
    createPaymentRepo.mockResolvedValue({ id: 'p1', amountKobo: 1_000_000n, status: 'pending' });

    const result = await createPayment(viewer, {
      duesItemId: 'd1',
      amountKobo: '1000000',
      bankRef: 'ref-1',
    });

    expect(createPaymentRepo).toHaveBeenCalledWith(
      expect.objectContaining({ memberId: 'viewer-1', amountKobo: 1_000_000n, bankRef: 'ref-1' }),
    );
    expect(result).toMatchObject({ amountKobo: '1000000', status: 'pending' });
  });
});
