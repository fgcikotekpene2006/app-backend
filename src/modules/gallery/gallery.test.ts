import { afterEach, describe, expect, it, vi } from 'vitest';

const findAlbums = vi.fn();
const findAlbumById = vi.fn();
const findPhotosByAlbum = vi.fn();
const createPhotoRepo = vi.fn();
const findMemories = vi.fn();
const createMemoryRepo = vi.fn();

vi.mock('./gallery.repository.js', () => ({
  findAlbums,
  findAlbumById,
  findPhotosByAlbum,
  createPhoto: createPhotoRepo,
  findMemories,
  createMemory: createMemoryRepo,
}));

const createSignedUploadUrl = vi.fn();
vi.mock('../../lib/supabase-admin.js', () => ({ createSignedUploadUrl }));

const { createMemory, createPhoto, listAlbumPhotos, listAlbums, listMemories, signUpload } =
  await import('./gallery.service.js');

const viewer = { id: 'viewer-1', roles: ['member'] as const };

afterEach(() => {
  vi.clearAllMocks();
});

describe('listAlbums', () => {
  it('caches per group', async () => {
    findAlbums.mockResolvedValue([{ id: 'a1', title: 'Reunion 2025', category: 'reunions' }]);
    await listAlbums(viewer, { group: 'event' });
    await listAlbums(viewer, { group: 'event' });
    expect(findAlbums).toHaveBeenCalledTimes(1);
  });
});

describe('listAlbumPhotos', () => {
  it('404s an album that does not exist', async () => {
    findAlbumById.mockResolvedValue(null);
    await expect(listAlbumPhotos(viewer, 'ghost')).rejects.toMatchObject({ status: 404 });
  });

  it('lists photos for an existing album', async () => {
    findAlbumById.mockResolvedValue({ id: 'a1' });
    findPhotosByAlbum.mockResolvedValue([
      { id: 'p1', albumId: 'a1', storagePath: 'x.jpg', caption: null },
    ]);
    const photos = await listAlbumPhotos(viewer, 'a1');
    expect(photos).toHaveLength(1);
  });
});

describe('signUpload', () => {
  it('never passes the client-supplied path through as-is', async () => {
    createSignedUploadUrl.mockResolvedValue({
      signedUrl: 'https://example.com/upload',
      token: 'tok',
      path: 'generated-path',
    });

    await signUpload(viewer, { bucket: 'photos', path: '../../etc/passwd' });

    const [bucket, path] = createSignedUploadUrl.mock.calls[0] as [string, string];
    expect(bucket).toBe('photos');
    expect(path.startsWith('viewer-1/')).toBe(true);
    expect(path).not.toContain('..');
    expect(path).not.toContain('/etc/');
  });
});

describe('createPhoto', () => {
  it('404s when the album does not exist', async () => {
    findAlbumById.mockResolvedValue(null);
    await expect(
      createPhoto(viewer, { albumId: 'ghost', storagePath: 'x.jpg' }),
    ).rejects.toMatchObject({ status: 404 });
    expect(createPhotoRepo).not.toHaveBeenCalled();
  });

  it('creates a photo scoped to the uploader', async () => {
    findAlbumById.mockResolvedValue({ id: 'a1' });
    createPhotoRepo.mockResolvedValue({
      id: 'p1',
      albumId: 'a1',
      storagePath: 'x.jpg',
      caption: null,
    });

    await createPhoto(viewer, { albumId: 'a1', storagePath: 'x.jpg' });

    expect(createPhotoRepo).toHaveBeenCalledWith(
      expect.objectContaining({ albumId: 'a1', uploadedBy: 'viewer-1' }),
    );
  });
});

describe('memories', () => {
  it('lists and caches memories', async () => {
    findMemories.mockResolvedValue([{ id: 'm1', body: 'hi', createdAt: new Date() }]);
    await listMemories(viewer);
    await listMemories(viewer);
    expect(findMemories).toHaveBeenCalledTimes(1);
  });

  it('creates a memory post', async () => {
    createMemoryRepo.mockResolvedValue({ id: 'm2', body: 'nostalgia', createdAt: new Date() });
    const result = await createMemory(viewer, { body: 'nostalgia' });
    expect(createMemoryRepo).toHaveBeenCalledWith('viewer-1', 'nostalgia');
    expect(result.body).toBe('nostalgia');
  });
});
