import { InputType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, Matches, MaxLength, Min } from 'class-validator';
import { Trim } from '../../common/trim.js';

@InputType()
export class CreateStudentInput {
  @Field()
  @Trim()
  @IsNotEmpty({ message: 'กรุณากรอกเลขประจำตัวนักเรียน' })
  @MaxLength(20, { message: 'เลขประจำตัวยาวได้ไม่เกิน 20 ตัวอักษร' })
  @Matches(/^[0-9]+$/, { message: 'เลขประจำตัวต้องเป็นตัวเลขเท่านั้น' })
  studentCode: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  prefixId: number;

  @Field()
  @Trim()
  @IsNotEmpty({ message: 'กรุณากรอกชื่อ' })
  @MaxLength(100, { message: 'ชื่อยาวได้ไม่เกิน 100 ตัวอักษร' })
  firstName: string;

  @Field()
  @Trim()
  @IsNotEmpty({ message: 'กรุณากรอกนามสกุล' })
  @MaxLength(100, { message: 'นามสกุลยาวได้ไม่เกิน 100 ตัวอักษร' })
  lastName: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  genderId: number;

  @Field({ description: 'วันเกิด ค.ศ. รูปแบบ YYYY-MM-DD' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'วันเกิดต้องอยู่ในรูปแบบ YYYY-MM-DD (ค.ศ.)',
  })
  birthDate: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  gradeLevelId: number;
}
