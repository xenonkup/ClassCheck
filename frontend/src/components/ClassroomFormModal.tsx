import { useRef } from 'react'
import { App, Form, Input, InputNumber, Modal, Select } from 'antd'
import { useMutation } from '@apollo/client/react'
import { useMasterData } from '../graphql/master.ts'
import { CREATE_CLASSROOM, UPDATE_CLASSROOM } from '../graphql/classrooms.ts'
import { fullName, type Classroom } from '../graphql/types.ts'
import { currentAcademicYear } from '../lib/dates.ts'
import { getErrorMessage } from '../lib/errors.ts'

interface Props {
  /** null = เพิ่มใหม่, มีค่า = แก้ไขห้องนี้ */
  classroom: Classroom | null
  onClose: () => void
}

interface FormValues {
  roomNo: string
  roomName: string
  academicYear: number
  gradeLevelId: number
  homeroomTeacherId?: number
}

/** 111 → { gradeCode: 'P1', roomName: '1' } ตามรูปแบบเลขห้องของโรงเรียน */
function parseRoomNo(roomNo: string) {
  const match = /^([12])([1-6])([1-9][0-9]?)$/.exec(roomNo.trim())
  if (!match) return null
  const [, stage, year, room] = match
  return { gradeCode: `${stage === '1' ? 'P' : 'M'}${year}`, room }
}

export default function ClassroomFormModal({ classroom, onClose }: Props) {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const { gradeLevels, teachers } = useMasterData()
  const isEdit = classroom !== null
  /** ชื่อห้องที่ระบบเติมให้ล่าสุด: ถ้าผู้ใช้แก้เองแล้วจะไม่ทับ */
  const lastAutoName = useRef<string | null>(null)

  const options = { refetchQueries: 'active' as const }
  const [createClassroom, createState] = useMutation(CREATE_CLASSROOM, options)
  const [updateClassroom, updateState] = useMutation(UPDATE_CLASSROOM, options)

  const initialValues: Partial<FormValues> = classroom
    ? {
        roomNo: classroom.roomNo,
        roomName: classroom.roomName,
        academicYear: classroom.academicYear,
        gradeLevelId: classroom.gradeLevelId,
        homeroomTeacherId: classroom.homeroomTeacherId ?? undefined,
      }
    : { academicYear: currentAcademicYear() }

  // พิมพ์เลขห้อง 111 → เลือกระดับชั้น ป.1 และตั้งชื่อห้อง ป.1/1 ให้
  const handleRoomNoChange = (roomNo: string) => {
    const parsed = parseRoomNo(roomNo)
    const grade = parsed && gradeLevels.find((g) => g.code === parsed.gradeCode)
    if (!parsed || !grade) return

    form.setFieldValue('gradeLevelId', grade.id)
    const currentName = form.getFieldValue('roomName') as string | undefined
    if (!currentName || currentName === lastAutoName.current) {
      const autoName = `${grade.name}/${parsed.room}`
      form.setFieldValue('roomName', autoName)
      lastAutoName.current = autoName
    }
  }

  const handleSubmit = async (values: FormValues) => {
    // ไม่เลือกครู = null (ตอนแก้ไข null แปลว่า "เอาครูประจำชั้นออก")
    const input = { ...values, homeroomTeacherId: values.homeroomTeacherId ?? null }
    try {
      if (isEdit) {
        await updateClassroom({ variables: { input: { id: classroom.id, ...input } } })
        message.success('บันทึกการแก้ไขแล้ว')
      } else {
        await createClassroom({ variables: { input } })
        message.success('เพิ่มห้องเรียนแล้ว')
      }
      onClose()
    } catch (error) {
      message.error(getErrorMessage(error))
    }
  }

  return (
    <Modal
      open
      title={isEdit ? 'แก้ไขห้องเรียน' : 'เพิ่มห้องเรียน'}
      okText="บันทึก"
      cancelText="ยกเลิก"
      onOk={() => form.submit()}
      onCancel={onClose}
      confirmLoading={createState.loading || updateState.loading}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={handleSubmit}
      >
        <Form.Item
          name="roomNo"
          label="เลขห้อง"
          extra="หลักแรก 1 = ประถม, 2 = มัธยม | หลักสอง = ชั้นปี | หลักสาม = ห้องที่ เช่น 111 = ป.1/1"
          rules={[
            { required: true, whitespace: true, message: 'กรุณากรอกเลขห้อง' },
            {
              pattern: /^\s*[12][1-6][1-9][0-9]?\s*$/,
              message: 'รูปแบบเลขห้องไม่ถูกต้อง เช่น 111, 243',
            },
          ]}
        >
          <Input
            placeholder="เช่น 111"
            onChange={(e) => handleRoomNoChange(e.target.value)}
          />
        </Form.Item>

        <Form.Item
          name="roomName"
          label="ชื่อห้อง"
          rules={[
            { required: true, whitespace: true, message: 'กรุณากรอกชื่อห้อง' },
            { max: 100, message: 'ยาวได้ไม่เกิน 100 ตัวอักษร' },
          ]}
        >
          <Input placeholder="เช่น ป.1/1" />
        </Form.Item>

        <Form.Item
          name="gradeLevelId"
          label="ระดับชั้น"
          rules={[{ required: true, message: 'กรุณาเลือกระดับชั้น' }]}
        >
          <Select
            placeholder="เลือกระดับชั้น"
            options={gradeLevels.map((g) => ({ value: g.id, label: g.name }))}
          />
        </Form.Item>

        <Form.Item
          name="academicYear"
          label="ปีการศึกษา (พ.ศ.)"
          rules={[{ required: true, message: 'กรุณากรอกปีการศึกษา' }]}
        >
          <InputNumber min={2500} max={2700} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="homeroomTeacherId" label="ครูประจำชั้น">
          <Select
            placeholder="ยังไม่กำหนด"
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            options={teachers.map((t) => ({ value: t.id, label: fullName(t) }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
