import { deletePost } from '../postsSlice';
import { useAppDispatch, useAppSelector } from '../../../app/store';

export function PostList() {
  const dispatch = useAppDispatch();
  const { items, filter } = useAppSelector((state) => state.posts);

  const posts = items.filter((post) => post.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <table>
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Descripción</th>
          <th>Acción</th>
        </tr>
      </thead>
      <tbody>
        {posts.map((post) => (
          <tr key={post.id}>
            <td>{post.name}</td>
            <td>{post.description}</td>
            <td>
              <button onClick={() => dispatch(deletePost(post.id))}>Eliminar</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
