import { HttpError } from '../../lib/http-error.js';
import { parseKobo } from '../../lib/money.js';
import type { Viewer } from '../../lib/privacy.js';
import * as duesRepository from './dues.repository.js';
import type { CreatePaymentBody, DuesItem, Payment } from './dues.schemas.js';

function shapeDuesItem(item: {
  id: string;
  label: string;
  kind: string;
  amountKobo: bigint;
}): DuesItem {
  return {
    id: item.id,
    label: item.label,
    kind: item.kind as DuesItem['kind'],
    amountKobo: item.amountKobo.toString(),
  };
}

function shapePayment(payment: { id: string; amountKobo: bigint; status: string }): Payment {
  return {
    id: payment.id,
    amountKobo: payment.amountKobo.toString(),
    status: payment.status as Payment['status'],
  };
}

export async function getDues(viewer: Viewer): Promise<{ items: DuesItem[]; history: Payment[] }> {
  const profile = await duesRepository.findProfileCohortId(viewer.id);
  const [items, history] = await Promise.all([
    duesRepository.findApplicableDuesItems(profile?.cohortId ?? null),
    duesRepository.findPaymentHistory(viewer.id),
  ]);

  return { items: items.map(shapeDuesItem), history: history.map(shapePayment) };
}

/**
 * bankRef is unique at the database level — a duplicate submission
 * (retry, or two members mistyping the same reference) surfaces as a 409
 * via the global Prisma-error mapping rather than a generic 500.
 */
export async function createPayment(viewer: Viewer, body: CreatePaymentBody): Promise<Payment> {
  const duesItem = await duesRepository.findDuesItemById(body.duesItemId);
  if (!duesItem) {
    throw HttpError.notFound('Dues item not found');
  }

  const payment = await duesRepository.createPayment({
    memberId: viewer.id,
    duesItemId: body.duesItemId,
    amountKobo: parseKobo(body.amountKobo),
    bankRef: body.bankRef,
    paidOn: body.paidOn ? new Date(body.paidOn) : null,
    proofPath: body.proofPath ?? null,
  });
  return shapePayment(payment);
}
