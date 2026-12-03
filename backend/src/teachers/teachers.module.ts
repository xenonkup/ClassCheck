import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Teacher } from './entities/teacher.entity.js';
import { TeachersService } from './teachers.service.js';
import { TeachersResolver } from './teachers.resolver.js';

@Module({
  imports: [TypeOrmModule.forFeature([Teacher])],
  providers: [TeachersResolver, TeachersService],
  exports: [TeachersService],
})
export class TeachersModule {}
