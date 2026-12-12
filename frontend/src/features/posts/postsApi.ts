import { request } from '../../api/client';
import { NewPost, Post } from './types';

export const postsApi = {
  getAll: () => request<Post[]>('/posts'),
  create: (post: NewPost) => request<Post>('/posts', { method: 'POST', body: JSON.stringify(post) }),
  remove: (id: number) => request<Post>(`/posts/${id}`, { method: 'DELETE' }),
};
