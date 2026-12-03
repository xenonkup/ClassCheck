import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MasterService } from './master.service.js';
import { MasterResolver } from './master.resolver.js';
import { Gender } from './entities/gender.entity.js';
import { Prefix } from './entities/prefix.entity.js';
import { GradeLevel } from './entities/grade-level.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Gender, Prefix, GradeLevel])],
  providers: [MasterResolver, MasterService],
  exports: [MasterService],
})
export class MasterModule {}
