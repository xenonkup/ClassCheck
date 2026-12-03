import { useState } from 'react'
import {
  App,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Select,
  Space,
  Table,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import { useMutation, useQuery } from '@apollo/client/react'
import { useMasterData } from '../graphql/master.ts'
import { CLASSROOMS, REMOVE_CLASSROOM } from '../graphql/classrooms.ts'
import { fullName, type Classroom, type ClassroomFilter } from '../graphql/types.ts'
import ClassroomFormModal from '../components/ClassroomFormModal.tsx'
import ClassroomMembersDrawer from '../components/ClassroomMembersDrawer.tsx'
import { currentAcademicYear } from '../lib/dates.ts'
import { getErrorMessage } from '../lib/errors.ts'

/** ตัดช่องว่าง และไม่ส่งช่องที่ว่าง (= ไม่กรองด้วยช่องนั้น) */
function cleanFilter(values: ClassroomFilter): ClassroomFilter {
  return {
    roomNo: values.roomNo?.trim() || undefined,
    roomName: values.roomName?.trim() || undefined,
    teacherName: values.teacherName?.trim() || undefined,
    academicYear: values.academicYear ?? undefined,
    gradeLevelId: values.gradeLevelId ?? undefined,
  }
}

export default function ClassroomsPage() {
  const { message } = App.useApp()
  const defaultFilter: ClassroomFilter = { academicYear: currentAcademicYear() }
  const [searchForm] = Form.useForm<ClassroomFilter>()
  const [filter, setFilter] = useState<ClassroomFilter>(defaultFilter)
  /** undefined = ปิดฟอร์ม, null = เพิ่มใหม่, Classroom = แก้ไข */
  const [editing, setEditing] = useState<Classroom | null | undefined>()
  const [membersOf, setMembersOf] = useState<number>()
  const { gradeLevels } = useMasterData()

  const { data, previousData, loading, error } = useQuery<
    { classrooms: Classroom[] },
    { filter: ClassroomFilter }
  >(CLASSROOMS, { variables: { filter } })
  const classrooms = data?.classrooms ?? previousData?.classrooms ?? []

  const [removeClassroom] = useMutation(REMOVE_CLASSROOM, {
    refetchQueries: 'active',
  })

  const handleRemove = async (classroom: Classroom) => {
    try {
      await removeClassroom({ variables: { id: classroom.id } })
      message.success(`ลบห้อง ${classroom.roomName} แล้ว`)
    } catch (err) {
      message.error(getErrorMessage(err))
    }
  }

  const columns: TableColumnsType<Classroom> = [
    { title: 'เลขห้อง', dataIndex: 'roomNo', width: 90 },
    { title: 'ชื่อห้อง', dataIndex: 'roomName', width: 120 },
    { title: 'ระดับชั้น', render: (_, c) => c.gradeLevel.name, width: 100 },
    { title: 'ปีการศึกษา', dataIndex: 'academicYear', width: 110 },
    {
      title: 'ครูประจำชั้น',
      render: (_, c) =>
        c.homeroomTeacher ? (
          fullName(c.homeroomTeacher)
        ) : (
          <Typography.Text type="secondary">ยังไม่กำหนด</Typography.Text>
        ),
    },
    {
      title: '',
      width: 260,
      render: (_, c) => (
        <Space>
          <Button size="small" type="primary" ghost onClick={() => setMembersOf(c.id)}>
            จัดการนักเรียน
          </Button>
          <Button size="small" onClick={() => setEditing(c)}>
            แก้ไข
          </Button>
          <Popconfirm
            title={`ลบห้อง ${c.roomName}?`}
            description="นักเรียนทุกคนในห้องจะถูกนำออกจากห้องด้วย"
            okText="ลบ"
            cancelText="ยกเลิก"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleRemove(c)}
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
            ห้องเรียน
          </Typography.Title>
          <Button type="primary" onClick={() => setEditing(null)}>
            + เพิ่มห้องเรียน
          </Button>
        </Space>

        <Form
          form={searchForm}
          layout="inline"
          initialValues={defaultFilter}
          onFinish={(values) => setFilter(cleanFilter(values))}
        >
          <Form.Item name="roomNo">
            <Input placeholder="เลขห้อง" allowClear style={{ width: 110 }} />
          </Form.Item>
          <Form.Item name="roomName">
            <Input placeholder="ชื่อห้อง" allowClear style={{ width: 130 }} />
          </Form.Item>
          <Form.Item name="teacherName">
            <Input placeholder="ชื่อครูประจำชั้น" allowClear />
          </Form.Item>
          <Form.Item name="gradeLevelId">
            <Select
              placeholder="ระดับชั้น"
              allowClear
              style={{ width: 120 }}
              options={gradeLevels.map((g) => ({ value: g.id, label: g.name }))}
            />
          </Form.Item>
          <Form.Item name="academicYear">
            <InputNumber placeholder="ปีการศึกษา" min={2500} max={2700} style={{ width: 120 }} />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              ค้นหา
            </Button>
            <Button
              onClick={() => {
                searchForm.resetFields()
                setFilter(defaultFilter)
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
          dataSource={classrooms}
          loading={loading}
          pagination={{ pageSize: 20, showTotal: (total) => `ทั้งหมด ${total} ห้อง` }}
        />
      </Space>

      {editing !== undefined && (
        <ClassroomFormModal classroom={editing} onClose={() => setEditing(undefined)} />
      )}
      {membersOf !== undefined && (
        <ClassroomMembersDrawer
          classroomId={membersOf}
          onClose={() => setMembersOf(undefined)}
        />
      )}
    </Card>
  )
}
