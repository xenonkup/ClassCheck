import { Module } from '@nestjs/common';
import { StudentsService } from './students.service.js';
import { StudentsResolver } from './students.resolver.js';

@Module({
  providers: [StudentsResolver, StudentsService],
})
export class StudentsModule {}
