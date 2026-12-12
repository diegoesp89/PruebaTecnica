import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { createStore } from './app/store';
import { postsApi } from './features/posts/postsApi';
import { Post } from './features/posts/types';

const posts: Post[] = [
  { id: 1, name: 'React', description: 'Front', createdAt: '' },
  { id: 2, name: 'Nest', description: 'Back', createdAt: '' },
];

function renderApp() {
  render(
    <StrictMode>
      <Provider store={createStore()}>
        <App />
      </Provider>
    </StrictMode>,
  );
}

describe('App', () => {
  it('fetches the list only once, even in StrictMode', async () => {
    const getAll = vi.spyOn(postsApi, 'getAll').mockResolvedValue(posts);
    renderApp();

    expect(await screen.findByText('React')).toBeTruthy();
    expect(getAll).toHaveBeenCalledTimes(1);
  });

  it('filters by name when "Buscar" is pressed, without calling the API', async () => {
    const getAll = vi.spyOn(postsApi, 'getAll').mockResolvedValue(posts);
    renderApp();
    await screen.findByText('React');

    await userEvent.type(screen.getByPlaceholderText('Filtro de nombre'), 'rea');
    // Typing alone does not filter
    expect(screen.queryByText('Nest')).toBeTruthy();

    await userEvent.click(screen.getByText('Buscar'));

    expect(screen.queryByText('React')).toBeTruthy();
    expect(screen.queryByText('Nest')).toBeNull();
    expect(getAll).toHaveBeenCalledTimes(1);
  });

  it('creates a post and clears the form', async () => {
    vi.spyOn(postsApi, 'getAll').mockResolvedValue([]);
    const create = vi
      .spyOn(postsApi, 'create')
      .mockResolvedValue({ id: 3, name: 'Nuevo', description: 'Desc', createdAt: '' });
    renderApp();

    await userEvent.type(screen.getByPlaceholderText('Nombre'), 'Nuevo');
    await userEvent.type(screen.getByPlaceholderText('Descripción'), 'Desc');
    await userEvent.click(screen.getByText('Crear'));

    expect(create).toHaveBeenCalledWith({ name: 'Nuevo', description: 'Desc' });
    expect(await screen.findByText('Nuevo')).toBeTruthy();
    expect((screen.getByPlaceholderText('Nombre') as HTMLInputElement).value).toBe('');
  });

  it('deletes a post', async () => {
    vi.spyOn(postsApi, 'getAll').mockResolvedValue(posts);
    const remove = vi.spyOn(postsApi, 'remove').mockResolvedValue(posts[0]);
    renderApp();
    await screen.findByText('React');

    await userEvent.click(screen.getAllByText('Eliminar')[0]);

    expect(remove).toHaveBeenCalledWith(1);
    expect(screen.queryByText('React')).toBeNull();
  });

  it('shows the API error', async () => {
    vi.spyOn(postsApi, 'getAll').mockRejectedValue(new Error('API is down'));
    renderApp();

    expect((await screen.findByRole('alert')).textContent).toBe('API is down');
  });
});
