import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class StudentFilterInput {
  @Field(() => String, { nullable: true })
  studentCode?: string | null;

  @Field(() => String, { nullable: true })
  name?: string | null;

  @Field(() => Int, { nullable: true })
  gradeLevelId?: number | null;
}
