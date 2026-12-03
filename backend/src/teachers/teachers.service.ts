import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Teacher } from './entities/teacher.entity.js';

@Injectable()
export class TeachersService {
  constructor(
    @InjectRepository(Teacher)
    private readonly teacherRepo: Repository<Teacher>,
  ) {}

  /** รายชื่อครูทั้งหมด (ใช้ทำ dropdown ครูประจำชั้น) */
  findAll() {
    return this.teacherRepo.find({
      relations: { prefix: true },
      order: { firstName: 'ASC', lastName: 'ASC' },
    });
  }

  /** ครูที่ยังไม่ถูกลบ หรือ null ถ้าไม่มี */
  findById(id: number) {
    return this.teacherRepo.findOneBy({ id });
  }
}
