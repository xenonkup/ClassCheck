import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, IsNull, Not, Repository } from 'typeorm';
import { Classroom } from './entities/classroom.entity.js';
import { ClassroomStudent } from './entities/classroom-student.entity.js';
import { CreateClassroomInput } from './dto/create-classroom.input.js';
import { UpdateClassroomInput } from './dto/update-classroom.input.js';
import { ClassroomFilterInput } from './dto/classroom-filter.input.js';
import { ClassroomStudentInput } from './dto/classroom-student.input.js';
import { MasterService } from '../master/master.service.js';
import { TeachersService } from '../teachers/teachers.service.js';
import { StudentsService } from '../students/students.service.js';
import { escapeLike } from '../common/escape-like.js';
import { currentAcademicYear } from '../common/academic-year.js';

const CLASSROOM_RELATIONS: FindOptionsRelations<Classroom> = {
  gradeLevel: true,
  homeroomTeacher: { prefix: true },
};

/** ข้อมูลห้องที่ต้องตรวจทั้งชุด ทั้งตอนเพิ่มและหลังแก้ */
interface ClassroomRules {
  roomNo: string;
  academicYear: number;
  gradeLevelId: number;
  homeroomTeacherId: number | null;
}

@Injectable()
export class ClassroomsService {
  constructor(
    @InjectRepository(Classroom)
    private readonly classroomRepo: Repository<Classroom>,
    @InjectRepository(ClassroomStudent)
    private readonly memberRepo: Repository<ClassroomStudent>,
    private readonly masterService: MasterService,
    private readonly teachersService: TeachersService,
    private readonly studentsService: StudentsService,
  ) {}

  // ---------- อ่าน ----------

  /** ค้นหาห้อง ใช้ QueryBuilder เพราะต้องค้นด้วยชื่อครู ซึ่งอยู่อีกตาราง */
  findAll(filter?: ClassroomFilterInput | null) {
    const roomNo = filter?.roomNo?.trim();
    const roomName = filter?.roomName?.trim();
    const teacherName = filter?.teacherName?.trim();

    const qb = this.classroomRepo
      .createQueryBuilder('classroom')
      .leftJoinAndSelect('classroom.gradeLevel', 'gradeLevel')
      .leftJoinAndSelect('classroom.homeroomTeacher', 'teacher')
      .leftJoinAndSelect('teacher.prefix', 'teacherPrefix')
      .orderBy('classroom.academicYear', 'DESC')
      .addOrderBy('gradeLevel.sortOrder', 'ASC')
      .addOrderBy('classroom.roomNo', 'ASC');

    if (roomNo) {
      qb.andWhere('classroom.roomNo LIKE :roomNo', {
        roomNo: `${escapeLike(roomNo)}%`,
      });
    }
    if (roomName) {
      qb.andWhere('classroom.roomName LIKE :roomName', {
        roomName: `%${escapeLike(roomName)}%`,
      });
    }
    if (teacherName) {
      // ต่อชื่อ + นามสกุล แล้วค้น → พิมพ์ชื่อ นามสกุล หรือชื่อเต็มก็เจอ
      qb.andWhere(
        "CONCAT(teacher.firstName, ' ', teacher.lastName) LIKE :teacherName",
        { teacherName: `%${escapeLike(teacherName)}%` },
      );
    }
    if (filter?.academicYear != null) {
      qb.andWhere('classroom.academicYear = :academicYear', {
        academicYear: filter.academicYear,
      });
    }
    if (filter?.gradeLevelId != null) {
      qb.andWhere('classroom.gradeLevelId = :gradeLevelId', {
        gradeLevelId: filter.gradeLevelId,
      });
    }

    return qb.getMany();
  }

  async findOne(id: number) {
    const classroom = await this.classroomRepo.findOne({
      where: { id },
      relations: CLASSROOM_RELATIONS,
    });
    if (!classroom) {
      throw new NotFoundException(`ไม่พบห้องเรียน id ${id}`);
    }
    return classroom;
  }

  // ---------- เพิ่ม / แก้ / ลบ ห้อง ----------

  async create(input: CreateClassroomInput) {
    const data = {
      ...input,
      homeroomTeacherId: input.homeroomTeacherId ?? null,
    };
    await this.assertValidClassroom(data);

    const saved = await this.classroomRepo.save(
      this.classroomRepo.create(data),
    );
    return this.findOne(saved.id);
  }

  async update(id: number, input: UpdateClassroomInput) {
    const current = await this.findOne(id);

    // homeroomTeacherId แยกออกมา เพราะ null มีความหมาย (= เอาครูออก)
    // ส่วนช่องอื่น null / ไม่ส่ง = ไม่แก้
    const { id: _id, homeroomTeacherId, ...rest } = input;
    const changes: Partial<Classroom> = Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value != null),
    );
    if (homeroomTeacherId !== undefined) {
      changes.homeroomTeacherId = homeroomTeacherId;
    }

    const next: ClassroomRules = {
      roomNo: changes.roomNo ?? current.roomNo,
      academicYear: changes.academicYear ?? current.academicYear,
      gradeLevelId: changes.gradeLevelId ?? current.gradeLevelId,
      homeroomTeacherId:
        changes.homeroomTeacherId !== undefined
          ? changes.homeroomTeacherId
          : current.homeroomTeacherId,
    };

    // ย้ายปี/ระดับชั้น ทั้งที่มีนักเรียนอยู่ จะทำให้ข้อมูลนักเรียนในห้องไม่ตรงกัน
    const movesYearOrGrade =
      next.academicYear !== current.academicYear ||
      next.gradeLevelId !== current.gradeLevelId;
    if (movesYearOrGrade) {
      const memberCount = await this.memberRepo.countBy({ classroomId: id });
      if (memberCount > 0) {
        throw new BadRequestException(
          `เปลี่ยนปีการศึกษาหรือระดับชั้นไม่ได้ เพราะมีนักเรียนในห้อง ${memberCount} คน ให้นำนักเรียนออกก่อน`,
        );
      }
    }

    await this.assertValidClassroom(next, id);

    if (Object.keys(changes).length > 0) {
      await this.classroomRepo.update(id, changes);
    }
    return this.findOne(id);
  }

  /** ลบห้อง และนำนักเรียนทุกคนออกจากห้อง ใน transaction เดียว */
  async remove(id: number) {
    const classroom = await this.findOne(id);

    await this.classroomRepo.manager.transaction(async (manager) => {
      await manager.softDelete(ClassroomStudent, {
        classroomId: id,
        deletedAt: IsNull(),
      });
      await manager.softDelete(Classroom, id);
    });

    return classroom;
  }

  // ---------- นักเรียนในห้อง ----------

  async addStudent({ classroomId, studentId }: ClassroomStudentInput) {
    const classroom = await this.findOne(classroomId);
    const student = await this.studentsService.findOne(studentId);

    // 1 คน อยู่ได้ 1 ห้องต่อปีการศึกษา (ฐานข้อมูลไม่ได้บังคับ ต้องตรวจเอง)
    const existing = await this.memberRepo.findOne({
      where: { studentId, academicYear: classroom.academicYear },
      relations: { classroom: true },
    });
    if (existing?.classroomId === classroomId) {
      throw new ConflictException(
        `${student.firstName} ${student.lastName} อยู่ในห้องนี้แล้ว`,
      );
    }
    if (existing) {
      throw new ConflictException(
        `${student.firstName} ${student.lastName} อยู่ห้อง ${existing.classroom?.roomName ?? 'อื่น'} ` +
          `ในปีการศึกษา ${classroom.academicYear} แล้ว ให้นำออกจากห้องเดิมก่อน`,
      );
    }

    // ระดับชั้นของนักเรียนคือ "ชั้นปัจจุบัน" จึงตรวจเฉพาะห้องของปีการศึกษาปัจจุบัน
    if (
      classroom.academicYear === currentAcademicYear() &&
      student.gradeLevelId !== classroom.gradeLevelId
    ) {
      throw new BadRequestException(
        `${student.firstName} ${student.lastName} อยู่ชั้น ${student.gradeLevel.name} ` +
          `แต่ห้องนี้เป็นชั้น ${classroom.gradeLevel.name}`,
      );
    }

    await this.memberRepo.insert({
      classroomId,
      studentId,
      academicYear: classroom.academicYear,
    });
    return classroom;
  }

  async removeStudent({ classroomId, studentId }: ClassroomStudentInput) {
    const classroom = await this.findOne(classroomId);

    const membership = await this.memberRepo.findOneBy({
      classroomId,
      studentId,
    });
    if (!membership) {
      throw new NotFoundException(
        `นักเรียน id ${studentId} ไม่ได้อยู่ในห้อง ${classroom.roomName}`,
      );
    }

    // soft delete = เก็บไว้เป็นประวัติการย้ายห้อง
    await this.memberRepo.softDelete(membership.id);
    return classroom;
  }

  // ---------- ตัวตรวจสอบ (ใช้ภายใน) ----------

  private async assertValidClassroom(data: ClassroomRules, exceptId?: number) {
    const notSelf = exceptId ? { id: Not(exceptId) } : {};

    // ระดับชั้นต้องมีจริง และเลขห้องต้องขึ้นต้นตรงกับระดับชั้น (P1 → 11, M4 → 24)
    const gradeLevel = await this.masterService.findGradeLevelById(
      data.gradeLevelId,
    );
    if (!gradeLevel) {
      throw new BadRequestException(`ไม่พบระดับชั้น id ${data.gradeLevelId}`);
    }
    const expectedPrefix =
      (gradeLevel.stage === 'PRIMARY' ? '1' : '2') + gradeLevel.code.slice(1);
    if (!data.roomNo.startsWith(expectedPrefix)) {
      throw new BadRequestException(
        `เลขห้อง ${data.roomNo} ไม่ตรงกับระดับชั้น ${gradeLevel.name} (ต้องขึ้นต้นด้วย ${expectedPrefix})`,
      );
    }

    // เลขห้องซ้ำได้ข้ามปี แต่ห้ามซ้ำในปีการศึกษาเดียวกัน
    const duplicate = await this.classroomRepo.existsBy({
      roomNo: data.roomNo,
      academicYear: data.academicYear,
      ...notSelf,
    });
    if (duplicate) {
      throw new ConflictException(
        `ห้อง ${data.roomNo} ปีการศึกษา ${data.academicYear} มีอยู่แล้ว`,
      );
    }

    if (data.homeroomTeacherId == null) return;

    const teacher = await this.teachersService.findById(data.homeroomTeacherId);
    if (!teacher) {
      throw new BadRequestException(`ไม่พบครู id ${data.homeroomTeacherId}`);
    }
    // ครู 1 คน เป็นครูประจำชั้นได้ 1 ห้องต่อปีการศึกษา
    const busyRoom = await this.classroomRepo.findOneBy({
      homeroomTeacherId: data.homeroomTeacherId,
      academicYear: data.academicYear,
      ...notSelf,
    });
    if (busyRoom) {
      throw new ConflictException(
        `ครู${teacher.firstName} ${teacher.lastName} เป็นครูประจำชั้นห้อง ${busyRoom.roomName} ` +
          `ในปีการศึกษา ${data.academicYear} แล้ว`,
      );
    }
  }
}
