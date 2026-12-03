import {
  Resolver,
  Query,
  Mutation,
  Args,
  Int,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { ClassroomsService } from './classrooms.service.js';
import { Classroom } from './entities/classroom.entity.js';
import { CreateClassroomInput } from './dto/create-classroom.input.js';
import { UpdateClassroomInput } from './dto/update-classroom.input.js';
import { ClassroomFilterInput } from './dto/classroom-filter.input.js';
import { ClassroomStudentInput } from './dto/classroom-student.input.js';
import { Student } from '../students/entities/student.entity.js';
import { StudentsService } from '../students/students.service.js';

@Resolver(() => Classroom)
export class ClassroomsResolver {
  constructor(
    private readonly classroomsService: ClassroomsService,
    private readonly studentsService: StudentsService,
  ) {}

  @Query(() => [Classroom], { name: 'classrooms' })
  findAll(
    @Args('filter', { type: () => ClassroomFilterInput, nullable: true })
    filter?: ClassroomFilterInput,
  ) {
    return this.classroomsService.findAll(filter);
  }

  @Query(() => Classroom, { name: 'classroom' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.classroomsService.findOne(id);
  }

  @Mutation(() => Classroom)
  createClassroom(@Args('input') input: CreateClassroomInput) {
    return this.classroomsService.create(input);
  }

  @Mutation(() => Classroom)
  updateClassroom(@Args('input') input: UpdateClassroomInput) {
    return this.classroomsService.update(input.id, input);
  }

  @Mutation(() => Classroom)
  removeClassroom(@Args('id', { type: () => Int }) id: number) {
    return this.classroomsService.remove(id);
  }

  @Mutation(() => Classroom)
  addStudentToClassroom(@Args('input') input: ClassroomStudentInput) {
    return this.classroomsService.addStudent(input);
  }

  @Mutation(() => Classroom)
  removeStudentFromClassroom(@Args('input') input: ClassroomStudentInput) {
    return this.classroomsService.removeStudent(input);
  }

  /** นักเรียนในห้อง: โหลดเฉพาะตอนที่หน้าเว็บขอ field นี้ */
  @ResolveField(() => [Student])
  students(@Parent() classroom: Classroom) {
    return this.studentsService.findByClassroom(classroom.id);
  }
}
