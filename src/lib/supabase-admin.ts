import { createClient } from '@supabase/supabase-js';

import { env } from '../config/env.js';

// Service-role client — never exposed to the browser, used server-side
// only for signed upload/download URLs against Supabase Storage.
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export const STORAGE_BUCKETS = ['photos', 'avatars', 'business-media', 'receipts'] as const;
export type StorageBucket = (typeof STORAGE_BUCKETS)[number];

export async function createSignedUploadUrl(
  bucket: StorageBucket,
  path: string,
): Promise<{ signedUrl: string; token: string; path: string }> {
  const { data, error } = await supabaseAdmin.storage.from(bucket).createSignedUploadUrl(path);
  if (error) {
    throw error;
  }
  return { signedUrl: data.signedUrl, token: data.token, path: data.path };
}

export async function createSignedUrl(
  bucket: StorageBucket,
  path: string,
  expiresInSeconds = 60 * 60,
): Promise<string> {
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error) {
    throw error;
  }
  return data.signedUrl;
}
