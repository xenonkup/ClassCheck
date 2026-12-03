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
import { Prefix } from '../../master/entities/prefix.entity.js';
import { Gender } from '../../master/entities/gender.entity.js';
import { GradeLevel } from '../../master/entities/grade-level.entity.js';


@ObjectType()
// ผูก class นี้กับตารางชื่อ students
@Entity('students')
export class Student {
  @Field(() => Int)
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Field()
  @Column({ name: 'student_code', type: 'varchar', length: 20 })
  studentCode: string;

  @Field(() => Int)
  @Column({ name: 'prefix_id', type: 'tinyint', unsigned: true })
  prefixId: number;

  @Field()
  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Field()
  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @Field(() => Int)
  @Column({ name: 'gender_id', type: 'tinyint', unsigned: true })
  genderId: number;

  @Field()
  @Column({ name: 'birth_date', type: 'date' })
  birthDate: string;

  @Field(() => Int)
  @Column({ name: 'grade_level_id', type: 'tinyint', unsigned: true })
  gradeLevelId: number;

  @Field()
  // ใส่เวลา
  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @Field()
  // อัพเดทเวลา
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  // ลบเวลา
  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;

    @Field(() => Prefix)
  @ManyToOne(() => Prefix)
  @JoinColumn({ name: 'prefix_id' })
  prefix: Prefix;

  @Field(() => Gender)
  @ManyToOne(() => Gender)
  @JoinColumn({ name: 'gender_id' })
  gender: Gender;

  @Field(() => GradeLevel)
  @ManyToOne(() => GradeLevel)
  @JoinColumn({ name: 'grade_level_id' })
  gradeLevel: GradeLevel;
}
