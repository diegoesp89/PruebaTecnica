import { describe, expect, it, vi } from 'vitest';
import { createStore } from '../../app/store';
import { postsApi } from './postsApi';
import { createPost, deletePost, fetchPosts, setFilter } from './postsSlice';
import { Post } from './types';

const post = (id: number, name = `Post ${id}`): Post => ({ id, name, description: '', createdAt: '' });

describe('postsSlice', () => {
  it('fetchPosts requests the list only once', async () => {
    const getAll = vi.spyOn(postsApi, 'getAll').mockResolvedValue([post(1)]);
    const store = createStore();

    await store.dispatch(fetchPosts());
    await store.dispatch(fetchPosts());

    expect(getAll).toHaveBeenCalledTimes(1);
    expect(store.getState().posts.items).toEqual([post(1)]);
  });

  it('fetchPosts can try again after a failed request', async () => {
    const getAll = vi
      .spyOn(postsApi, 'getAll')
      .mockRejectedValueOnce(new Error('API is down'))
      .mockResolvedValueOnce([post(1)]);
    const store = createStore();

    await store.dispatch(fetchPosts());
    await store.dispatch(fetchPosts());

    expect(getAll).toHaveBeenCalledTimes(2);
    expect(store.getState().posts.items).toEqual([post(1)]);
  });

  it('createPost adds the post returned by the API', async () => {
    vi.spyOn(postsApi, 'create').mockResolvedValue(post(2));
    const store = createStore();

    await store.dispatch(createPost({ name: 'Post 2', description: '' }));

    expect(store.getState().posts.items).toEqual([post(2)]);
  });

  it('deletePost removes the post with the id that was sent', async () => {
    vi.spyOn(postsApi, 'getAll').mockResolvedValue([post(1), post(2)]);
    vi.spyOn(postsApi, 'remove').mockResolvedValue(post(1));
    const store = createStore();

    await store.dispatch(fetchPosts());
    await store.dispatch(deletePost(1));

    expect(store.getState().posts.items).toEqual([post(2)]);
  });

  it('stores the error message when the API fails', async () => {
    vi.spyOn(postsApi, 'create').mockRejectedValue(new Error('name should not be empty'));
    const store = createStore();

    await store.dispatch(createPost({ name: '', description: '' }));

    expect(store.getState().posts.error).toBe('name should not be empty');
  });

  it('setFilter stores the filter text', () => {
    const store = createStore();
    store.dispatch(setFilter('hola'));
    expect(store.getState().posts.filter).toBe('hola');
  });
});
