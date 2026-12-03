import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Gender } from './entities/gender.entity.js';
import { Prefix } from './entities/prefix.entity.js';
import { GradeLevel } from './entities/grade-level.entity.js';

@Injectable()
export class MasterService {
  constructor(
    @InjectRepository(Gender)
    private readonly genderRepo: Repository<Gender>,
    @InjectRepository(Prefix)
    private readonly prefixRepo: Repository<Prefix>,
    @InjectRepository(GradeLevel)
    private readonly gradeLevelRepo: Repository<GradeLevel>,
  ) {}

  findGenders() {
    return this.genderRepo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  findPrefixes() {
    return this.prefixRepo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  findGradeLevels() {
    return this.gradeLevelRepo.find({ order: { sortOrder: 'ASC' } });
  }

  findPrefixById(id: number) {
    return this.prefixRepo.findOneBy({ id });
  }

  genderExists(id: number) {
    return this.genderRepo.existsBy({ id });
  }

  gradeLevelExists(id: number) {
    return this.gradeLevelRepo.existsBy({ id });
  }

  findGradeLevelById(id: number) {
    return this.gradeLevelRepo.findOneBy({ id });
  }
}
