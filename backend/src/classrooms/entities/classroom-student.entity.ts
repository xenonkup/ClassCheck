import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Classroom } from './classroom.entity.js';
import { Student } from '../../students/entities/student.entity.js';

/**
 * นักเรียน 1 คน ในห้อง 1 ห้อง
 * "นำออกจากห้อง" = soft delete แถวนี้ จึงเก็บประวัติการย้ายห้องไว้ได้
 * (ใช้ภายใน ไม่ได้เปิดเป็น type ของ GraphQL)
 */
@Entity('classroom_students')
export class ClassroomStudent {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ name: 'classroom_id', type: 'int', unsigned: true })
  classroomId: number;

  @Column({ name: 'student_id', type: 'int', unsigned: true })
  studentId: number;

  /** ต้องตรงกับ classrooms.academic_year ใช้กันนักเรียนอยู่ 2 ห้องในปีเดียวกัน */
  @Column({ name: 'academic_year', type: 'smallint', unsigned: true })
  academicYear: number;

  @CreateDateColumn({ name: 'added_at', type: 'datetime' })
  addedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => Classroom)
  @JoinColumn({ name: 'classroom_id' })
  classroom: Classroom;

  @ManyToOne(() => Student)
  @JoinColumn({ name: 'student_id' })
  student: Student;
}
