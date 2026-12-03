import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsService } from './students.service.js';
import { StudentsResolver } from './students.resolver.js';
import { Student } from './entities/student.entity.js';
import { MasterModule } from '../master/master.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Student]), MasterModule],
  providers: [StudentsResolver, StudentsService],
  exports: [StudentsService],
})
export class StudentsModule {}
