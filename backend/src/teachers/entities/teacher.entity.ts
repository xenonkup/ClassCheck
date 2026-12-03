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

@ObjectType()
@Entity('teachers')
export class Teacher {
  @Field(() => Int)
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Field()
  @Column({ name: 'teacher_code', type: 'varchar', length: 20 })
  teacherCode: string;

  @Field(() => Int)
  @Column({ name: 'prefix_id', type: 'tinyint', unsigned: true })
  prefixId: number;

  @Field()
  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Field()
  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;

  @Field(() => Prefix)
  @ManyToOne(() => Prefix)
  @JoinColumn({ name: 'prefix_id' })
  prefix: Prefix;
}
