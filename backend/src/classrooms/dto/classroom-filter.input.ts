import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class ClassroomFilterInput {
  @Field(() => String, { nullable: true, description: 'เลขห้อง (ขึ้นต้นด้วย)' })
  roomNo?: string | null;

  @Field(() => String, { nullable: true, description: 'ชื่อห้อง (มีคำนี้)' })
  roomName?: string | null;

  @Field(() => String, {
    nullable: true,
    description: 'ชื่อ นามสกุล หรือชื่อเต็มของครูประจำชั้น',
  })
  teacherName?: string | null;

  @Field(() => Int, { nullable: true })
  academicYear?: number | null;

  @Field(() => Int, { nullable: true })
  gradeLevelId?: number | null;
}
