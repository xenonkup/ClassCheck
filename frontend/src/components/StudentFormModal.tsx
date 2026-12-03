import { App, DatePicker, Form, Input, Modal, Select } from 'antd'
import { useMutation } from '@apollo/client/react'
import dayjs, { type Dayjs } from 'dayjs'
import { useMasterData } from '../graphql/master.ts'
import { CREATE_STUDENT, UPDATE_STUDENT } from '../graphql/students.ts'
import type { Student } from '../graphql/types.ts'
import { getErrorMessage } from '../lib/errors.ts'

interface Props {
  /** null = เพิ่มใหม่, มีค่า = แก้ไขคนนี้ */
  student: Student | null
  onClose: () => void
}

interface FormValues {
  studentCode: string
  prefixId: number
  firstName: string
  lastName: string
  genderId: number
  birthDate: Dayjs
  gradeLevelId: number
}

export default function StudentFormModal({ student, onClose }: Props) {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const { prefixes, genders, gradeLevels } = useMasterData()
  const isEdit = student !== null

  const options = { refetchQueries: 'active' as const }
  const [createStudent, createState] = useMutation(CREATE_STUDENT, options)
  const [updateStudent, updateState] = useMutation(UPDATE_STUDENT, options)

  const initialValues: Partial<FormValues> | undefined = student
    ? {
        studentCode: student.studentCode,
        prefixId: student.prefixId,
        firstName: student.firstName,
        lastName: student.lastName,
        genderId: student.genderId,
        birthDate: dayjs(student.birthDate),
        gradeLevelId: student.gradeLevelId,
      }
    : undefined

  // เลือกคำนำหน้าที่ผูกกับเพศ (เช่น ด.ช.) → เลือกเพศให้อัตโนมัติ
  const handlePrefixChange = (prefixId: number) => {
    const genderId = prefixes.find((p) => p.id === prefixId)?.genderId
    if (genderId) form.setFieldValue('genderId', genderId)
  }

  const handleSubmit = async (values: FormValues) => {
    const input = { ...values, birthDate: values.birthDate.format('YYYY-MM-DD') }
    try {
      if (isEdit) {
        await updateStudent({ variables: { input: { id: student.id, ...input } } })
        message.success('บันทึกการแก้ไขแล้ว')
      } else {
        await createStudent({ variables: { input } })
        message.success('เพิ่มนักเรียนแล้ว')
      }
      onClose()
    } catch (error) {
      message.error(getErrorMessage(error))
    }
  }

  return (
    <Modal
      open
      title={isEdit ? 'แก้ไขข้อมูลนักเรียน' : 'เพิ่มนักเรียน'}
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
          name="studentCode"
          label="เลขประจำตัวนักเรียน"
          rules={[
            { required: true, whitespace: true, message: 'กรุณากรอกเลขประจำตัว' },
            { pattern: /^\s*[0-9]+\s*$/, message: 'ต้องเป็นตัวเลขเท่านั้น' },
            { max: 20, message: 'ยาวได้ไม่เกิน 20 ตัว' },
          ]}
        >
          <Input placeholder="เช่น 69001" />
        </Form.Item>

        <Form.Item
          name="prefixId"
          label="คำนำหน้า"
          rules={[{ required: true, message: 'กรุณาเลือกคำนำหน้า' }]}
        >
          <Select
            placeholder="เลือกคำนำหน้า"
            options={prefixes.map((p) => ({ value: p.id, label: p.name }))}
            onChange={handlePrefixChange}
          />
        </Form.Item>

        <Form.Item
          name="firstName"
          label="ชื่อ"
          rules={[
            { required: true, whitespace: true, message: 'กรุณากรอกชื่อ' },
            { max: 100, message: 'ยาวได้ไม่เกิน 100 ตัวอักษร' },
          ]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          name="lastName"
          label="นามสกุล"
          rules={[
            { required: true, whitespace: true, message: 'กรุณากรอกนามสกุล' },
            { max: 100, message: 'ยาวได้ไม่เกิน 100 ตัวอักษร' },
          ]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          name="genderId"
          label="เพศ"
          rules={[{ required: true, message: 'กรุณาเลือกเพศ' }]}
        >
          <Select
            placeholder="เลือกเพศ"
            options={genders.map((g) => ({ value: g.id, label: g.name }))}
          />
        </Form.Item>

        <Form.Item
          name="birthDate"
          label="วันเกิด"
          rules={[{ required: true, message: 'กรุณาเลือกวันเกิด' }]}
        >
          <DatePicker
            format="DD/MM/YYYY"
            placeholder="วัน/เดือน/ปี ค.ศ."
            disabledDate={(date) => date.isAfter(dayjs(), 'day')}
            style={{ width: '100%' }}
          />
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
      </Form>
    </Modal>
  )
}
