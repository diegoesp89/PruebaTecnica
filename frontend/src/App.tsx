import { useEffect } from 'react';
import { PostFilter } from './features/posts/components/PostFilter';
import { PostList } from './features/posts/components/PostList';
import { fetchPosts } from './features/posts/postsSlice';
import { useAppDispatch, useAppSelector } from './app/store';
import { PostForm } from './features/posts/components/PostForm';

export function App() {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.posts.error);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <main>
      <h1>Posts</h1>
      {error && <p role="alert">{error}</p>}
      <PostFilter />
      <PostList />
      <PostForm />
    </main>
  );
}
