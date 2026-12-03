/**
 * ปีการศึกษาปัจจุบัน (พ.ศ.)
 * ปีการศึกษาไทยเริ่มเดือนพฤษภาคม: ม.ค.–เม.ย. ยังนับเป็นปีการศึกษาของปีก่อน
 * เช่น ธ.ค. 2026 → 2569, ก.พ. 2027 → 2569, มิ.ย. 2027 → 2570
 */
export function currentAcademicYear(now = new Date()): number {
  const MAY = 4; // getMonth() นับจาก 0
  const christianYear =
    now.getMonth() >= MAY ? now.getFullYear() : now.getFullYear() - 1;
  return christianYear + 543;
}
