import { Resolver, Query } from '@nestjs/graphql';
import { MasterService } from './master.service.js';
import { Gender } from './entities/gender.entity.js';
import { Prefix } from './entities/prefix.entity.js';
import { GradeLevel } from './entities/grade-level.entity.js';

@Resolver()
export class MasterResolver {
  constructor(private readonly masterService: MasterService) {}

  @Query(() => [Gender])
  genders() {
    return this.masterService.findGenders();
  }

  @Query(() => [Prefix])
  prefixes() {
    return this.masterService.findPrefixes();
  }

  @Query(() => [GradeLevel])
  gradeLevels() {
    return this.masterService.findGradeLevels();
  }
}
