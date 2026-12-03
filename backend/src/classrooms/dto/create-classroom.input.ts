import { InputType, Field, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../common/trim.js';

@InputType()
export class CreateClassroomInput {
  @Field({ description: 'เลขห้อง เช่น 111 = ป.1/1, 243 = ม.4/3' })
  @Trim()
  @Matches(/^[12][1-6][1-9][0-9]?$/, {
    message: 'เลขห้องต้องเป็น [1=ประถม/2=มัธยม][ชั้นปี 1-6][ห้องที่] เช่น 111 = ป.1/1',
  })
  roomNo: string;

  @Field()
  @Trim()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อห้อง' })
  @MaxLength(100, { message: 'ชื่อห้องยาวได้ไม่เกิน 100 ตัวอักษร' })
  roomName: string;

  @Field(() => Int, { description: 'ปีการศึกษา (พ.ศ.) เช่น 2569' })
  @IsInt()
  @Min(2500, { message: 'ปีการศึกษาต้องเป็น พ.ศ. เช่น 2569' })
  @Max(2700, { message: 'ปีการศึกษาต้องเป็น พ.ศ. เช่น 2569' })
  academicYear: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  gradeLevelId: number;

  @Field(() => Int, {
    nullable: true,
    description: 'ครูประจำชั้น (ไม่ใส่ = ยังไม่กำหนด)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  homeroomTeacherId?: number | null;
}
