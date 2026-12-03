import { InputType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@InputType()
export class ClassroomStudentInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  classroomId: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  studentId: number;
}
