import { NewPost, Post } from './types';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error([body.message].flat().join(', ') || response.statusText);
  }

  return body;
}

export const postsApi = {
  getAll: () => request<Post[]>('/posts'),
  create: (post: NewPost) => request<Post>('/posts', { method: 'POST', body: JSON.stringify(post) }),
  remove: (id: number) => request<Post>(`/posts/${id}`, { method: 'DELETE' }),
};
