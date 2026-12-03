import { CreateStudentInput } from './create-student.input.js';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@InputType()
export class UpdateStudentInput extends PartialType(CreateStudentInput) {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  id: number;
}
