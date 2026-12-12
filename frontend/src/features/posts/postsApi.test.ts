import { describe, expect, it, vi } from 'vitest';
import { postsApi } from './postsApi';

function mockFetch(status: number, body: unknown) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

describe('postsApi', () => {
  it('getAll sends GET /api/posts', async () => {
    const fetch = mockFetch(200, []);
    await postsApi.getAll();
    expect(fetch.mock.calls[0][0]).toBe('/api/posts');
  });

  it('create sends POST with the post in the body', async () => {
    const fetch = mockFetch(201, {});
    await postsApi.create({ name: 'a', description: 'b' });
    expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'POST', body: '{"name":"a","description":"b"}' });
  });

  it('remove sends DELETE /api/posts/:id', async () => {
    const fetch = mockFetch(200, {});
    await postsApi.remove(3);
    expect(fetch.mock.calls[0]).toMatchObject(['/api/posts/3', { method: 'DELETE' }]);
  });

  it('throws an Error with the API message', async () => {
    mockFetch(400, { message: ['name should not be empty'] });
    await expect(postsApi.create({ name: '', description: '' })).rejects.toThrow('name should not be empty');
  });
});
