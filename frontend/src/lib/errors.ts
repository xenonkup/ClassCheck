import { CombinedGraphQLErrors } from '@apollo/client'

interface NestErrorExtensions {
  originalError?: { message?: string | string[] }
}

/**
 * ดึงข้อความ error ที่อ่านรู้เรื่องจาก Apollo
 * - error จาก class-validator: ข้อความอยู่ใน extensions.originalError.message (เป็น array)
 * - error ที่ service throw เอง: อยู่ใน message ตรง ๆ
 */
export function getErrorMessage(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const first = error.errors[0]
    const original = (first?.extensions as NestErrorExtensions | undefined)
      ?.originalError?.message
    if (Array.isArray(original)) return original.join(', ')
    return original ?? first?.message ?? error.message
  }
  if (error instanceof Error) return error.message
  return 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
}
