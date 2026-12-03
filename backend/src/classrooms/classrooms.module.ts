import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Classroom } from './entities/classroom.entity.js';
import { ClassroomStudent } from './entities/classroom-student.entity.js';
import { ClassroomsService } from './classrooms.service.js';
import { ClassroomsResolver } from './classrooms.resolver.js';
import { MasterModule } from '../master/master.module.js';
import { TeachersModule } from '../teachers/teachers.module.js';
import { StudentsModule } from '../students/students.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Classroom, ClassroomStudent]),
    MasterModule,
    TeachersModule,
    StudentsModule,
  ],
  providers: [ClassroomsResolver, ClassroomsService],
})
export class ClassroomsModule {}
