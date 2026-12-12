import { FormEvent, useState } from 'react';
import { createPost } from '../postsSlice';
import { useAppDispatch } from '../../../app/store';

export function PostForm() {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await dispatch(createPost({ name, description }));

    if (createPost.fulfilled.match(result)) {
      setName('');
      setDescription('');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} />
      <button type="submit" disabled={!name.trim()}>
        Crear
      </button>
    </form>
  );
}
