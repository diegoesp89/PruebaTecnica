import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePostDto } from './dto/create-post.dto';
import { Post } from './entities/post.entity';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
  ) {}

  findAll(): Promise<Post[]> {
    this.logger.log('Fetching all posts');
    return this.postRepository.find({ order: { id: 'ASC' } });
  }

  async create(dto: CreatePostDto): Promise<Post> {
    const post = await this.postRepository.save({ name: dto.name, description: dto.description ?? '' });
    this.logger.log(`Post created with ID: ${post.id}`);
    return post;
  }

  async remove(id: number): Promise<Post> {
    this.logger.log(`Removing post with ID: ${id}`);
    const post = await this.postRepository.findOne({ where: { id } });
    if (!post) {
      this.logger.warn(`Post with ID: ${id} not found`);
      throw new NotFoundException(`Post with ID ${id} not found`);
    }

    await this.postRepository.delete(id);
    this.logger.log(`Post with ID: ${id} removed successfully`);
    return post;
  }
}
