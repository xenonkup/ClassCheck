import { gql } from '@apollo/client'

const CLASSROOM_FIELDS = gql`
  fragment ClassroomFields on Classroom {
    id
    roomNo
    roomName
    academicYear
    gradeLevelId
    homeroomTeacherId
    gradeLevel {
      name
    }
    homeroomTeacher {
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

export const CLASSROOMS = gql`
  ${CLASSROOM_FIELDS}
  query Classrooms($filter: ClassroomFilterInput) {
    classrooms(filter: $filter) {
      ...ClassroomFields
    }
  }
`

/** ห้องเดียว พร้อมรายชื่อนักเรียนในห้อง */
export const CLASSROOM_MEMBERS = gql`
  ${CLASSROOM_FIELDS}
  query ClassroomMembers($id: Int!) {
    classroom(id: $id) {
      ...ClassroomFields
      students {
        id
        studentCode
        firstName
        lastName
        prefix {
          shortName
        }
        gradeLevel {
          name
        }
      }
    }
  }
`

export const CREATE_CLASSROOM = gql`
  mutation CreateClassroom($input: CreateClassroomInput!) {
    createClassroom(input: $input) {
      id
    }
  }
`

export const UPDATE_CLASSROOM = gql`
  mutation UpdateClassroom($input: UpdateClassroomInput!) {
    updateClassroom(input: $input) {
      id
    }
  }
`

export const REMOVE_CLASSROOM = gql`
  mutation RemoveClassroom($id: Int!) {
    removeClassroom(id: $id) {
      id
    }
  }
`

export const ADD_STUDENT_TO_CLASSROOM = gql`
  mutation AddStudentToClassroom($input: ClassroomStudentInput!) {
    addStudentToClassroom(input: $input) {
      id
    }
  }
`

export const REMOVE_STUDENT_FROM_CLASSROOM = gql`
  mutation RemoveStudentFromClassroom($input: ClassroomStudentInput!) {
    removeStudentFromClassroom(input: $input) {
      id
    }
  }
`
