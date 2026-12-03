// รูปร่างข้อมูลที่ได้จาก GraphQL (ตรงกับ backend/src/schema.gql)

export interface Prefix {
  id: number
  name: string
  shortName: string
  genderId: number | null
}

export interface Gender {
  id: number
  name: string
}

export interface GradeLevel {
  id: number
  code: string
  name: string
}

export interface Teacher {
  id: number
  teacherCode: string
  firstName: string
  lastName: string
  prefix: { shortName: string }
}

export interface Student {
  id: number
  studentCode: string
  prefixId: number
  firstName: string
  lastName: string
  genderId: number
  birthDate: string
  gradeLevelId: number
  prefix: { shortName: string }
  gender: { name: string }
  gradeLevel: { name: string }
}

export interface Classroom {
  id: number
  roomNo: string
  roomName: string
  academicYear: number
  gradeLevelId: number
  homeroomTeacherId: number | null
  gradeLevel: { name: string }
  homeroomTeacher: Teacher | null
}

export interface StudentFilter {
  studentCode?: string
  name?: string
  gradeLevelId?: number
}

export interface ClassroomFilter {
  roomNo?: string
  roomName?: string
  teacherName?: string
  academicYear?: number
  gradeLevelId?: number
}

/** ชื่อเต็มพร้อมคำนำหน้า เช่น ด.ช.ปกรณ์ แสงทอง */
export function fullName(person: {
  prefix?: { shortName: string } | null
  firstName: string
  lastName: string
}): string {
  return `${person.prefix?.shortName ?? ''}${person.firstName} ${person.lastName}`
}
