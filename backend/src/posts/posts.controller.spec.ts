import { describe, expect, it, vi } from 'vitest';
import { Post } from './entities/post.entity';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

describe('PostsController', () => {
  const post: Post = { id: 1, name: 'Test de Posteo', description: 'Descripcioncita', createdAt: new Date() };

  // The controller only delegates to the service
  const service = {
    findAll: vi.fn().mockResolvedValue([post]),
    create: vi.fn().mockResolvedValue(post),
    remove: vi.fn().mockResolvedValue(post),
  };
  const controller = new PostsController(service as unknown as PostsService);

  it('findAll', async () => {
    expect(await controller.findAll()).toEqual([post]);
  });

  it('create', async () => {
    expect(await controller.create({ name: 'Test de Posteo' })).toEqual(post);
    expect(service.create).toHaveBeenCalledWith({ name: 'Test de Posteo' });
  });

  it('remove', async () => {
    expect(await controller.remove(1)).toEqual(post);
    expect(service.remove).toHaveBeenCalledWith(1);
  });
});
