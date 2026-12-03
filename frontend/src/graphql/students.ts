import { gql } from '@apollo/client'

const STUDENT_FIELDS = gql`
  fragment StudentFields on Student {
    id
    studentCode
    prefixId
    firstName
    lastName
    genderId
    birthDate
    gradeLevelId
    prefix {
      shortName
    }
    gender {
      name
    }
    gradeLevel {
      name
    }
  }
`

export const STUDENTS = gql`
  ${STUDENT_FIELDS}
  query Students($filter: StudentFilterInput) {
    students(filter: $filter) {
      ...StudentFields
    }
  }
`

export const CREATE_STUDENT = gql`
  mutation CreateStudent($input: CreateStudentInput!) {
    createStudent(createStudentInput: $input) {
      id
    }
  }
`

export const UPDATE_STUDENT = gql`
  mutation UpdateStudent($input: UpdateStudentInput!) {
    updateStudent(updateStudentInput: $input) {
      id
    }
  }
`

export const REMOVE_STUDENT = gql`
  mutation RemoveStudent($id: Int!) {
    removeStudent(id: $id) {
      id
    }
  }
`
