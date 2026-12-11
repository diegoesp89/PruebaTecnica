import { PostsService } from './posts.service';
import { Post } from './entities/post.entity';
import { Repository } from 'typeorm';
import { NotFoundException, Logger } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('PostsService', () => {
  const post: Post = {
    id: 1,
    name: 'Test de Posteo',
    description: 'Descripcioncita',
    createdAt: new Date(),
  };

  const mockRepository = {
    find: vi.fn(),
    save: vi.fn(),
    findOne: vi.fn(),
    delete: vi.fn(),
  };

  const service = new PostsService(mockRepository as unknown as Repository<Post>);

  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  describe('findAll', () => {
    it('returns all posts', async () => {
      mockRepository.find.mockResolvedValue([post]);

      expect(await service.findAll()).toEqual([post]);
    });
  });

  it('create a new post and returns it', async () => {
    const dto = { name: 'Test de Posteo', description: 'Descripcioncita' };
    mockRepository.save.mockResolvedValue(post);

    expect(await service.create(dto)).toEqual(post);
    expect(mockRepository.save).toHaveBeenCalledWith(dto);
  });

  it('removes a post and returns it', async () => {
    mockRepository.findOne.mockResolvedValue(post);
    mockRepository.delete.mockResolvedValue({ affected: 1 });

    expect(await service.remove(1)).toEqual(post);
    expect(mockRepository.delete).toHaveBeenCalledWith(1);
  });

  it('throws NotFoundException when trying to remove a non-existing post', async () => {
    mockRepository.findOne.mockResolvedValue(null);

    await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    expect(mockRepository.delete).not.toHaveBeenCalled();
  });

  it('creates an empty description if none is provided', async () => {
    const dto = { name: 'Test de Posteo' };
    const postWithEmptyDescription = { ...post, description: '' };
    mockRepository.save.mockResolvedValue(postWithEmptyDescription);

    expect(await service.create(dto)).toEqual(postWithEmptyDescription);
    expect(mockRepository.save).toHaveBeenCalledWith({ name: 'Test de Posteo', description: '' });
  });

  it('logs messages for each operation', async () => {
    const dto = { name: 'Test de Posteo', description: 'Descripcioncita' };
    mockRepository.find.mockResolvedValue([post]);
    mockRepository.save.mockResolvedValue(post);
    mockRepository.findOne.mockResolvedValue(post);
    mockRepository.delete.mockResolvedValue({ affected: 1 });

    await service.findAll();
    await service.create(dto);
    await service.remove(1);

    expect(Logger.prototype.log).toHaveBeenCalledWith('Fetching all posts');
    expect(Logger.prototype.log).toHaveBeenCalledWith(`Post created with ID: ${post.id}`);
    expect(Logger.prototype.log).toHaveBeenCalledWith(`Removing post with ID: 1`);
    expect(Logger.prototype.log).toHaveBeenCalledWith(`Post with ID: 1 removed successfully`);
  });
});
