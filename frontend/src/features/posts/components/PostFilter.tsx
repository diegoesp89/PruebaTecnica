import { FormEvent, useState } from 'react';
import { setFilter } from '../postsSlice';
import { useAppDispatch, useAppSelector } from '../../../app/store';

export function PostFilter() {
  const dispatch = useAppDispatch();
  const filter = useAppSelector((state) => state.posts.filter);
  // What the user types; the list only changes when they press "Buscar"
  const [text, setText] = useState(filter);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    dispatch(setFilter(text));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Filtro de nombre" value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit">Buscar</button>
    </form>
  );
}
