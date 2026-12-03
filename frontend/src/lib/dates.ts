import dayjs from 'dayjs'

/** อายุเต็มปี จากวันเกิดรูปแบบ YYYY-MM-DD */
export function calcAge(birthDate: string): number {
  return dayjs().diff(dayjs(birthDate), 'year')
}

/**
 * ปีการศึกษาปัจจุบัน (พ.ศ.) ปีการศึกษาไทยเริ่มเดือนพฤษภาคม
 * (ตรงกับ backend: src/common/academic-year.ts)
 */
export function currentAcademicYear(now = new Date()): number {
  const MAY = 4
  const year = now.getMonth() >= MAY ? now.getFullYear() : now.getFullYear() - 1
  return year + 543
}
