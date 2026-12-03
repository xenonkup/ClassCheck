import { Layout, Menu, Typography } from 'antd'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import StudentsPage from './pages/StudentsPage.tsx'
import ClassroomsPage from './pages/ClassroomsPage.tsx'

const MENU_ITEMS = [
  { key: '/students', label: 'นักเรียน' },
  { key: '/classrooms', label: 'ห้องเรียน' },
]

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          ClassCheck
        </Typography.Title>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={MENU_ITEMS}
          onClick={({ key }) => navigate(key)}
          style={{ flex: 1 }}
        />
      </Layout.Header>
      <Layout.Content style={{ padding: 24 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/students" replace />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/classrooms" element={<ClassroomsPage />} />
          <Route path="*" element={<Navigate to="/students" replace />} />
        </Routes>
      </Layout.Content>
    </Layout>
  )
}
