import { Resolver, Query } from '@nestjs/graphql';
import { TeachersService } from './teachers.service.js';
import { Teacher } from './entities/teacher.entity.js';

@Resolver(() => Teacher)
export class TeachersResolver {
  constructor(private readonly teachersService: TeachersService) {}

  @Query(() => [Teacher], { name: 'teachers' })
  findAll() {
    return this.teachersService.findAll();
  }
}
