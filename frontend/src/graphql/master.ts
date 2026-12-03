import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import type { Gender, GradeLevel, Prefix, Teacher } from './types.ts'

interface MasterData {
  prefixes: Prefix[]
  genders: Gender[]
  gradeLevels: GradeLevel[]
  teachers: Teacher[]
}

/** ตัวเลือกของ dropdown ทั้งหมด ดึงครั้งเดียวในคำขอเดียว */
const MASTER_DATA = gql`
  query MasterData {
    prefixes {
      id
      name
      shortName
      genderId
    }
    genders {
      id
      name
    }
    gradeLevels {
      id
      code
      name
    }
    teachers {
      id
      teacherCode
      firstName
      lastName
      prefix {
        shortName
      }
    }
  }
`

export function useMasterData() {
  const { data } = useQuery<MasterData>(MASTER_DATA)
  return {
    prefixes: data?.prefixes ?? [],
    genders: data?.genders ?? [],
    gradeLevels: data?.gradeLevels ?? [],
    teachers: data?.teachers ?? [],
  }
}
