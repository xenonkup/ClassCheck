-- =====================================================================
-- Report: นักเรียนเพศชาย อายุ 10–12 ปี พร้อมชื่อห้องเรียนของแต่ละคน
-- Database: MySQL (quizdev_a6)
--
-- หมายเหตุ
--   * birth_date เก็บเป็น ค.ศ. แต่ academic_year เก็บเป็น พ.ศ.
--   * ทุกตารางใช้ Soft Delete จึงต้องกรอง deleted_at IS NULL ทุกตารางที่ใช้
--   * ห้องเรียนที่แสดง = ห้องในปีการศึกษาปัจจุบัน (ปีการศึกษาไทยเริ่มเดือน พ.ค.)
--     นักเรียนที่ยังไม่มีห้องยังแสดงอยู่ โดยช่องห้องเป็น '-'
-- =====================================================================

SELECT
  s.student_code                                   AS student_code,
  CONCAT(COALESCE(p.short_name, ''), s.first_name, ' ', s.last_name)
                                                   AS full_name,
  g.name                                           AS gender,
  s.birth_date                                     AS birth_date,
  TIMESTAMPDIFF(YEAR, s.birth_date, CURDATE())     AS age,
  gl.name                                          AS grade_level,
  COALESCE(c.room_name, '-')                       AS classroom_name,
  c.academic_year                                  AS academic_year
FROM students s
  INNER JOIN master_gender g
    ON g.id = s.gender_id
  LEFT JOIN master_prefix p
    ON p.id = s.prefix_id
  LEFT JOIN grade_levels gl
    ON gl.id = s.grade_level_id
  -- ห้องของนักเรียน: เฉพาะที่ยังอยู่ในห้อง และเป็นปีการศึกษาปัจจุบัน (พ.ศ.)
  LEFT JOIN classroom_students cs
    ON  cs.student_id = s.id
    AND cs.deleted_at IS NULL
    AND cs.academic_year = YEAR(CURDATE()) + 543 - IF(MONTH(CURDATE()) < 5, 1, 0)
  LEFT JOIN classrooms c
    ON  c.id = cs.classroom_id
    AND c.deleted_at IS NULL
WHERE s.deleted_at IS NULL
  -- เพศชาย: ใช้รหัส 'M' ไม่ผูกกับ id หรือคำภาษาไทย
  AND g.code = 'M'
  -- อายุ 10–12 ปี (เต็มปี) = เกิดหลัง "วันนี้ย้อนไป 13 ปี" และไม่เกิน "วันนี้ย้อนไป 10 ปี"
  -- เขียนเป็นช่วงของ birth_date แทนการคำนวณอายุทุกแถว จึงใช้ index ของ birth_date ได้
  -- (ให้ผลเท่ากับ TIMESTAMPDIFF(YEAR, birth_date, CURDATE()) BETWEEN 10 AND 12)
  AND s.birth_date >  DATE_SUB(CURDATE(), INTERVAL 13 YEAR)
  AND s.birth_date <= DATE_SUB(CURDATE(), INTERVAL 10 YEAR)
ORDER BY
  c.room_no IS NULL,   -- นักเรียนที่ยังไม่มีห้องไว้ท้ายสุด
  c.room_no,
  s.student_code;
