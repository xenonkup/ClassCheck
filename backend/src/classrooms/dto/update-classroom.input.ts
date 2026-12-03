import { InputType, Field, Int, PartialType } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';
import { CreateClassroomInput } from './create-classroom.input.js';

@InputType({
  description:
    'ส่งเฉพาะช่องที่จะแก้ ช่องที่ไม่ส่งจะคงค่าเดิม (homeroomTeacherId: null = เอาครูประจำชั้นออก)',
})
export class UpdateClassroomInput extends PartialType(CreateClassroomInput) {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  id: number;
}
