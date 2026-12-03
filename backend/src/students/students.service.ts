import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindOptionsRelations,
  FindOptionsWhere,
  IsNull,
  Like,
  Not,
  Repository,
} from 'typeorm';
import { CreateStudentInput } from './dto/create-student.input.js';
import { UpdateStudentInput } from './dto/update-student.input.js';
import { StudentFilterInput } from './dto/student-filter.input.js';
import { Student } from './entities/student.entity.js';
import { escapeLike } from '../common/escape-like.js';
import { MasterService } from '../master/master.service.js';
import { ClassroomStudent } from '../classrooms/entities/classroom-student.entity.js';

// ข้อมูลที่เชื่อมกัน ใช้ซ้ำทุกที่ที่ดึงนักเรียน
const STUDENT_RELATIONS: FindOptionsRelations<Student> = {
  prefix: true,
  gender: true,
  gradeLevel: true,
};

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
    private readonly masterService: MasterService,
  ) {}

  // ---------- อ่าน ----------

  findAll(filter?: StudentFilterInput | null) {
    const studentCode = filter?.studentCode?.trim();
    const name = filter?.name?.trim();
    const gradeLevelId = filter?.gradeLevelId;

    // เงื่อนไขที่ต้องตรง "ทุกข้อ" (AND)
    const base: FindOptionsWhere<Student> = {};
    if (studentCode) {
      base.studentCode = Like(`${escapeLike(studentCode)}%`);
    }
    if (gradeLevelId != null) {
      base.gradeLevelId = gradeLevelId;
    }

    // ชื่อ "หรือ" นามสกุล (OR) → ใช้ array: แต่ละตัวคือทางเลือกหนึ่ง
    const where = name
      ? [
          { ...base, firstName: Like(`%${escapeLike(name)}%`) },
          { ...base, lastName: Like(`%${escapeLike(name)}%`) },
        ]
      : base;

    return this.studentRepo.find({
      where,
      relations: STUDENT_RELATIONS,
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const student = await this.studentRepo.findOne({
      where: { id },
      relations: STUDENT_RELATIONS,
    });
    if (!student) {
      throw new NotFoundException(`ไม่พบนักเรียน id ${id}`);
    }
    return student;
  }

  /** นักเรียนที่ยังอยู่ในห้องนี้ (ไม่รวมคนที่ถูกนำออกหรือถูกลบไปแล้ว) */
  findByClassroom(classroomId: number) {
    return this.studentRepo
      .createQueryBuilder('student')
      .innerJoin(
        ClassroomStudent,
        'member',
        'member.studentId = student.id AND member.classroomId = :classroomId AND member.deletedAt IS NULL',
        { classroomId },
      )
      .leftJoinAndSelect('student.prefix', 'prefix')
      .leftJoinAndSelect('student.gender', 'gender')
      .leftJoinAndSelect('student.gradeLevel', 'gradeLevel')
      .orderBy('student.studentCode', 'ASC')
      .getMany();
  }

  // ---------- เพิ่ม ----------

  async create(input: CreateStudentInput) {
    await this.assertStudentCodeAvailable(input.studentCode);
    await this.assertValidStudentData(input);

    const saved = await this.studentRepo.save(this.studentRepo.create(input));
    return this.findOne(saved.id);
  }

  // ---------- แก้ ----------

  async update(id: number, input: UpdateStudentInput) {
    const current = await this.findOne(id);

    // เอา id ออก และทิ้งช่องที่ไม่ได้ส่งมา / ส่ง null มา (= ไม่แก้ช่องนั้น)
    const { id: _id, ...rest } = input;
    const changes = Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value != null),
    ) as Partial<CreateStudentInput>;

    if (changes.studentCode && changes.studentCode !== current.studentCode) {
      await this.assertStudentCodeAvailable(changes.studentCode, id);
    }

    // ตรวจข้อมูล "หลังแก้" ทั้งชุด เช่น เปลี่ยนแค่เพศ ก็ต้องยังเข้ากับคำนำหน้าเดิม
    await this.assertValidStudentData({
      prefixId: changes.prefixId ?? current.prefixId,
      genderId: changes.genderId ?? current.genderId,
      gradeLevelId: changes.gradeLevelId ?? current.gradeLevelId,
      birthDate: changes.birthDate ?? current.birthDate,
    });

    if (Object.keys(changes).length > 0) {
      await this.studentRepo.update(id, changes);
    }
    return this.findOne(id);
  }

  // ---------- ลบ (Soft Delete) ----------

  /** ลบนักเรียน และนำออกจากห้องที่ยังอยู่ ใน transaction เดียว */
  async remove(id: number) {
    const student = await this.findOne(id);

    await this.studentRepo.manager.transaction(async (manager) => {
      // deletedAt: IsNull() = ไม่ไปทับเวลาของประวัติห้องเก่าที่ถูกนำออกไปแล้ว
      await manager.softDelete(ClassroomStudent, {
        studentId: id,
        deletedAt: IsNull(),
      });
      await manager.softDelete(Student, id);
    });

    return student;
  }

  // ---------- ตัวตรวจสอบ (ใช้ภายใน) ----------

  /** เลขประจำตัวห้ามซ้ำ รวมถึงคนที่ถูกลบไปแล้ว (เลขไม่ควรถูกนำกลับมาใช้) */
  private async assertStudentCodeAvailable(
    studentCode: string,
    exceptId?: number,
  ) {
    const taken = await this.studentRepo.exists({
      where: {
        studentCode,
        ...(exceptId ? { id: Not(exceptId) } : {}),
      },
      withDeleted: true,
    });
    if (taken) {
      throw new ConflictException(`เลขประจำตัว ${studentCode} ถูกใช้แล้ว`);
    }
  }

  /** ตรวจว่า id ของ master มีจริง คำนำหน้าเข้ากับเพศ และวันเกิดถูกต้อง */
  private async assertValidStudentData(data: {
    prefixId: number;
    genderId: number;
    gradeLevelId: number;
    birthDate: string;
  }) {
    const prefix = await this.masterService.findPrefixById(data.prefixId);
    if (!prefix) {
      throw new BadRequestException(`ไม่พบคำนำหน้า id ${data.prefixId}`);
    }
    if (!(await this.masterService.genderExists(data.genderId))) {
      throw new BadRequestException(`ไม่พบเพศ id ${data.genderId}`);
    }
    if (prefix.genderId != null && prefix.genderId !== data.genderId) {
      throw new BadRequestException(
        `คำนำหน้า "${prefix.shortName}" ไม่ตรงกับเพศที่เลือก`,
      );
    }
    if (!(await this.masterService.gradeLevelExists(data.gradeLevelId))) {
      throw new BadRequestException(`ไม่พบระดับชั้น id ${data.gradeLevelId}`);
    }
    this.assertValidBirthDate(data.birthDate);
  }

  private assertValidBirthDate(birthDate: string) {
    const [year, month, day] = birthDate.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    // กันวันที่ไม่มีจริง เช่น 2019-02-30 (JS จะปัดเป็น 2 มี.ค. ให้เอง)
    const isRealDate =
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day;
    if (!isRealDate) {
      throw new BadRequestException(`วันเกิด ${birthDate} ไม่มีอยู่จริง`);
    }

    // กันวันเกิดในอนาคต (รวมถึงกรณีกรอกปี พ.ศ. เช่น 2562)
    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
    if (birthDate > today) {
      throw new BadRequestException('วันเกิดต้องไม่เป็นวันในอนาคต (ใช้ปี ค.ศ.)');
    }
  }
}
