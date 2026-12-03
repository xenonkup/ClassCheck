import { ObjectType, Field, Int } from '@nestjs/graphql';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { GradeLevel } from '../../master/entities/grade-level.entity.js';
import { Teacher } from '../../teachers/entities/teacher.entity.js';

@ObjectType()
@Entity('classrooms')
export class Classroom {
  @Field(() => Int)
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Field({ description: 'เลขห้อง เช่น 111 = ป.1/1, 243 = ม.4/3' })
  @Column({ name: 'room_no', type: 'varchar', length: 20 })
  roomNo: string;

  @Field()
  @Column({ name: 'room_name', type: 'varchar', length: 100 })
  roomName: string;

  @Field(() => Int, { description: 'ปีการศึกษา (พ.ศ.)' })
  @Column({ name: 'academic_year', type: 'smallint', unsigned: true })
  academicYear: number;

  @Field(() => Int)
  @Column({ name: 'grade_level_id', type: 'tinyint', unsigned: true })
  gradeLevelId: number;

  @Field(() => Int, { nullable: true })
  @Column({
    name: 'homeroom_teacher_id',
    type: 'int',
    unsigned: true,
    nullable: true,
  })
  homeroomTeacherId: number | null;

  @Field()
  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @Field()
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;

  @Field(() => GradeLevel)
  @ManyToOne(() => GradeLevel)
  @JoinColumn({ name: 'grade_level_id' })
  gradeLevel: GradeLevel;

  @Field(() => Teacher, { nullable: true })
  @ManyToOne(() => Teacher, { nullable: true })
  @JoinColumn({ name: 'homeroom_teacher_id' })
  homeroomTeacher: Teacher | null;
}
