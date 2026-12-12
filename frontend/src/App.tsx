import { useEffect } from 'react';
import { PostFilter } from './components/PostFilter';
import { PostList } from './components/PostList';
import { fetchPosts } from './postsSlice';
import { useAppDispatch, useAppSelector } from './store';
import { PostForm } from './components/PostForm';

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
