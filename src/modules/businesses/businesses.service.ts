import { cache, cached } from '../../lib/cache.js';
import { can } from '../../lib/permissions.js';
import { HttpError } from '../../lib/http-error.js';
import type { Viewer } from '../../lib/privacy.js';
import * as businessesRepository from './businesses.repository.js';
import type {
  AddBusinessMediaBody,
  Business,
  BusinessesQuery,
  BusinessMedia,
  CreateBusinessBody,
} from './businesses.schemas.js';

const BUSINESSES_CACHE_TTL_SECONDS = 30;
const BUSINESSES_CACHE_PREFIX = 'businesses:list:';

function businessesCacheKey(category: string | undefined): string {
  return `${BUSINESSES_CACHE_PREFIX}${category ?? 'all'}`;
}

function shape(business: { id: string; name: string; category: string; status: string }): Business {
  return {
    id: business.id,
    name: business.name,
    category: business.category,
    status: business.status as Business['status'],
  };
}

export async function listBusinesses(_viewer: Viewer, query: BusinessesQuery): Promise<Business[]> {
  const businesses = await cached(
    businessesCacheKey(query.category),
    BUSINESSES_CACHE_TTL_SECONDS,
    () => businessesRepository.findApprovedBusinesses(query.category),
  );
  return businesses.map(shape);
}

export async function createBusiness(viewer: Viewer, body: CreateBusinessBody): Promise<Business> {
  const business = await businessesRepository.createBusiness({
    ownerId: viewer.id,
    name: body.name,
    category: body.category,
    services: body.services ?? null,
    description: body.description ?? null,
    contact: body.contact ?? null,
  });
  await cache.deleteByPrefix(BUSINESSES_CACHE_PREFIX);
  return shape(business);
}

export async function addBusinessMedia(
  viewer: Viewer,
  businessId: string,
  body: AddBusinessMediaBody,
): Promise<BusinessMedia> {
  const business = await businessesRepository.findBusinessById(businessId);
  if (!business) {
    throw HttpError.notFound('Business not found');
  }
  if (business.ownerId !== viewer.id && !can(viewer.roles, 'approve')) {
    throw HttpError.forbidden('FORBIDDEN', 'Only the business owner or staff can add media');
  }

  const media = await businessesRepository.addBusinessMedia(
    businessId,
    body.storagePath,
    body.caption ?? null,
  );
  return {
    id: media.id,
    businessId: media.businessId,
    storagePath: media.storagePath,
    caption: media.caption,
  };
}
