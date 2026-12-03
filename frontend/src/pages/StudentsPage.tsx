import { useState } from 'react'
import {
  App,
  Button,
  Card,
  Form,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import { useMutation, useQuery } from '@apollo/client/react'
import { useMasterData } from '../graphql/master.ts'
import { REMOVE_STUDENT, STUDENTS } from '../graphql/students.ts'
import { fullName, type Student, type StudentFilter } from '../graphql/types.ts'
import StudentFormModal from '../components/StudentFormModal.tsx'
import { calcAge } from '../lib/dates.ts'
import { getErrorMessage } from '../lib/errors.ts'

/** ตัดช่องว่าง และไม่ส่งช่องที่ว่าง (= ไม่กรองด้วยช่องนั้น) */
function cleanFilter(values: StudentFilter): StudentFilter {
  return {
    studentCode: values.studentCode?.trim() || undefined,
    name: values.name?.trim() || undefined,
    gradeLevelId: values.gradeLevelId ?? undefined,
  }
}

export default function StudentsPage() {
  const { message } = App.useApp()
  const [searchForm] = Form.useForm<StudentFilter>()
  const [filter, setFilter] = useState<StudentFilter>({})
  /** undefined = ปิดฟอร์ม, null = เพิ่มใหม่, Student = แก้ไข */
  const [editing, setEditing] = useState<Student | null | undefined>()
  const { gradeLevels } = useMasterData()

  const { data, previousData, loading, error } = useQuery<
    { students: Student[] },
    { filter: StudentFilter }
  >(STUDENTS, { variables: { filter } })
  const students = data?.students ?? previousData?.students ?? []

  const [removeStudent] = useMutation(REMOVE_STUDENT, {
    refetchQueries: 'active',
  })

  const handleRemove = async (student: Student) => {
    try {
      await removeStudent({ variables: { id: student.id } })
      message.success(`ลบ ${fullName(student)} แล้ว`)
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  const columns: TableColumnsType<Student> = [
    { title: 'เลขประจำตัว', dataIndex: 'studentCode', width: 120 },
    { title: 'ชื่อ-นามสกุล', render: (_, s) => fullName(s) },
    { title: 'เพศ', render: (_, s) => s.gender.name, width: 80 },
    { title: 'วันเกิด', dataIndex: 'birthDate', width: 120 },
    {
      title: 'อายุ',
      render: (_, s) => `${calcAge(s.birthDate)} ปี`,
      width: 80,
    },
    { title: 'ระดับชั้น', render: (_, s) => s.gradeLevel.name, width: 100 },
    {
      title: '',
      width: 150,
      render: (_, s) => (
        <Space>
          <Button size="small" onClick={() => setEditing(s)}>
            แก้ไข
          </Button>
          <Popconfirm
            title={`ลบ ${fullName(s)}?`}
            description="นักเรียนจะถูกนำออกจากห้องเรียนด้วย"
            okText="ลบ"
            cancelText="ยกเลิก"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleRemove(s)}
          >
            <Button size="small" danger>
              ลบ
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card>
      <Space orientation="vertical" size="large" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Typography.Title level={3} style={{ margin: 0 }}>
            นักเรียน
          </Typography.Title>
          <Button type="primary" onClick={() => setEditing(null)}>
            + เพิ่มนักเรียน
          </Button>
        </Space>

        <Form
          form={searchForm}
          layout="inline"
          onFinish={(values) => setFilter(cleanFilter(values))}
        >
          <Form.Item name="studentCode">
            <Input placeholder="เลขประจำตัว" allowClear />
          </Form.Item>
          <Form.Item name="name">
            <Input placeholder="ชื่อหรือนามสกุล" allowClear />
          </Form.Item>
          <Form.Item name="gradeLevelId">
            <Select
              placeholder="ระดับชั้น"
              allowClear
              style={{ width: 140 }}
              options={gradeLevels.map((g) => ({ value: g.id, label: g.name }))}
            />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              ค้นหา
            </Button>
            <Button
              onClick={() => {
                searchForm.resetFields()
                setFilter({})
              }}
            >
              ล้าง
            </Button>
          </Space>
        </Form>

        {error && (
          <Typography.Text type="danger">{getErrorMessage(error)}</Typography.Text>
        )}

        <Table
          rowKey="id"
          columns={columns}
          dataSource={students}
          loading={loading}
          pagination={{ pageSize: 20, showTotal: (total) => `ทั้งหมด ${total} คน` }}
        />
      </Space>

      {editing !== undefined && (
        <StudentFormModal student={editing} onClose={() => setEditing(undefined)} />
      )}
    </Card>
  )
}
