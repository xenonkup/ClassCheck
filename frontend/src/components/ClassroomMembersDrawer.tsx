import { useState } from 'react'
import {
  Alert,
  App,
  Button,
  Descriptions,
  Drawer,
  Popconfirm,
  Select,
  Space,
  Table,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import { useMutation, useQuery } from '@apollo/client/react'
import {
  ADD_STUDENT_TO_CLASSROOM,
  CLASSROOM_MEMBERS,
  REMOVE_STUDENT_FROM_CLASSROOM,
} from '../graphql/classrooms.ts'
import { STUDENTS } from '../graphql/students.ts'
import { fullName, type Classroom, type Student } from '../graphql/types.ts'
import { getErrorMessage } from '../lib/errors.ts'

type Member = Pick<Student, 'id' | 'studentCode' | 'firstName' | 'lastName' | 'prefix' | 'gradeLevel'>

interface Props {
  classroomId: number
  onClose: () => void
}

export default function ClassroomMembersDrawer({ classroomId, onClose }: Props) {
  const { message } = App.useApp()
  const [selectedStudentId, setSelectedStudentId] = useState<number>()

  const { data, loading, error } = useQuery<
    { classroom: Classroom & { students: Member[] } },
    { id: number }
  >(CLASSROOM_MEMBERS, { variables: { id: classroomId } })
  const classroom = data?.classroom
  const members = classroom?.students ?? []

  // ตัวเลือกนักเรียนที่จะเพิ่ม: ระดับชั้นเดียวกับห้อง และยังไม่อยู่ในห้องนี้
  // (นักเรียนที่อยู่ห้องอื่นในปีเดียวกัน backend จะปฏิเสธพร้อมบอกเหตุผล)
  const { data: candidatesData } = useQuery<
    { students: Student[] },
    { filter: { gradeLevelId?: number } }
  >(STUDENTS, {
    variables: { filter: { gradeLevelId: classroom?.gradeLevelId } },
    skip: !classroom,
  })
  const memberIds = new Set(members.map((m) => m.id))
  const candidates = (candidatesData?.students ?? []).filter((s) => !memberIds.has(s.id))

  const options = { refetchQueries: 'active' as const }
  const [addStudent, addState] = useMutation(ADD_STUDENT_TO_CLASSROOM, options)
  const [removeStudent] = useMutation(REMOVE_STUDENT_FROM_CLASSROOM, options)

  const handleAdd = async () => {
    if (!selectedStudentId) return
    try {
      await addStudent({ variables: { input: { classroomId, studentId: selectedStudentId } } })
      message.success('เพิ่มนักเรียนเข้าห้องแล้ว')
      setSelectedStudentId(undefined)
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  const handleRemove = async (member: Member) => {
    try {
      await removeStudent({ variables: { input: { classroomId, studentId: member.id } } })
      message.success(`นำ ${fullName(member)} ออกจากห้องแล้ว`)
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  const columns: TableColumnsType<Member> = [
    { title: 'เลขประจำตัว', dataIndex: 'studentCode', width: 120 },
    { title: 'ชื่อ-นามสกุล', render: (_, m) => fullName(m) },
    { title: 'ระดับชั้น', render: (_, m) => m.gradeLevel.name, width: 100 },
    {
      title: '',
      width: 110,
      render: (_, m) => (
        <Popconfirm
          title={`นำ ${fullName(m)} ออกจากห้อง?`}
          okText="นำออก"
          cancelText="ยกเลิก"
          okButtonProps={{ danger: true }}
          onConfirm={() => handleRemove(m)}
        >
          <Button size="small" danger>
            นำออก
          </Button>
        </Popconfirm>
      ),
    },
  ]

  return (
    <Drawer
      open
      size={720}
      title={classroom ? `จัดการนักเรียน: ${classroom.roomName}` : 'จัดการนักเรียน'}
      onClose={onClose}
    >
      {error && <Alert type="error" title={getErrorMessage(error)} />}

      {classroom && (
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <Descriptions size="small" column={2} bordered>
            <Descriptions.Item label="เลขห้อง">{classroom.roomNo}</Descriptions.Item>
            <Descriptions.Item label="ระดับชั้น">{classroom.gradeLevel.name}</Descriptions.Item>
            <Descriptions.Item label="ปีการศึกษา">{classroom.academicYear}</Descriptions.Item>
            <Descriptions.Item label="ครูประจำชั้น">
              {classroom.homeroomTeacher ? fullName(classroom.homeroomTeacher) : '-'}
            </Descriptions.Item>
          </Descriptions>

          <Space.Compact style={{ width: '100%' }}>
            <Select
              style={{ width: '100%' }}
              placeholder={`ค้นหานักเรียนชั้น ${classroom.gradeLevel.name} เพื่อเพิ่มเข้าห้อง`}
              value={selectedStudentId}
              onChange={setSelectedStudentId}
              showSearch={{ optionFilterProp: 'label' }}
              options={candidates.map((s) => ({
                value: s.id,
                label: `${s.studentCode} ${fullName(s)}`,
              }))}
            />
            <Button
              type="primary"
              onClick={handleAdd}
              disabled={!selectedStudentId}
              loading={addState.loading}
            >
              เพิ่มเข้าห้อง
            </Button>
          </Space.Compact>

          <Typography.Text type="secondary">
            นักเรียนในห้อง {members.length} คน
          </Typography.Text>
          <Table
            rowKey="id"
            size="small"
            columns={columns}
            dataSource={members}
            loading={loading}
            pagination={false}
          />
        </Space>
      )}
    </Drawer>
  )
}
