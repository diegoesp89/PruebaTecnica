import { createAsyncThunk, createSlice, isFulfilled, isRejected, PayloadAction } from '@reduxjs/toolkit';
import { postsApi } from './postsApi';
import { Post, NewPost } from './types';

export interface PostsState {
  items: Post[];
  filter: string;
  requested: boolean;
  error: string | null;
}

const initialState: PostsState = {
  items: [],
  filter: '',
  requested: false,
  error: null,
};

// `condition` prevents fetching the list more than once per page load
export const fetchPosts = createAsyncThunk('posts/fetchAll', () => postsApi.getAll(), {
  condition: (_, { getState }) => !(getState() as { posts: PostsState }).posts.requested,
});

export const createPost = createAsyncThunk('posts/create', (post: NewPost) => postsApi.create(post));

export const deletePost = createAsyncThunk('posts/delete', (id: number) => postsApi.remove(id));

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<string>) {
      state.filter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.requested = true;
      })
      .addCase(fetchPosts.rejected, (state) => {
        // Allows trying again after a failed fetch
        state.requested = false;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.items = state.items.filter((post) => post.id !== action.meta.arg);
      })
      .addMatcher(isRejected(fetchPosts, createPost, deletePost), (state, action) => {
        state.error = action.error.message ?? 'Unexpected error';
      })
      .addMatcher(isFulfilled(fetchPosts, createPost, deletePost), (state) => {
        state.error = null;
      });
  },
});

export const { setFilter } = postsSlice.actions;
export default postsSlice.reducer;
