# ClassCheck: ระบบบันทึกนักเรียนเข้าห้องเรียน

ระบบจัดการข้อมูลนักเรียนและห้องเรียน (Frontend & Backend) สำหรับ QuizDev A6

- **หน้านักเรียน:** เพิ่ม / แก้ไข / ลบ และค้นหาด้วยเลขประจำตัว, ชื่อหรือนามสกุล, ระดับชั้น
- **หน้าห้องเรียน:** เพิ่ม / แก้ไข / ลบ และค้นหาด้วยเลขห้อง, ชื่อห้อง, ครูประจำชั้น พร้อมเพิ่มนักเรียนเข้าห้องและนำนักเรียนออกจากห้อง
- **รายงาน SQL:** นักเรียนเพศชาย อายุ 10–12 ปี พร้อมชื่อห้องเรียน ([Report.sql](Report.sql))

**🌐 ทดลองใช้งาน:** https://classcheck-ep21.onrender.com
**GraphQL (GraphiQL):** https://classcheck-ep21.onrender.com/graphql

> Deploy บน Render แพ็กเกจฟรี ถ้าไม่มีคนใช้งานสักพัก การเปิดครั้งแรกอาจต้องรอราว 1 นาที

## Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Ant Design 6, Apollo Client 4, React Router 8 |
| API | NestJS 12, **GraphQL** (Apollo Server, code-first), TypeORM 1, class-validator |
| Database | MySQL (ฐานข้อมูลที่โจทย์เตรียมไว้ให้) |

**Node version ที่ใช้:** `v24.16.0` (npm `11.13.0`)

## โครงสร้างโปรเจกต์

```
ClassCheck/
├── backend/            NestJS GraphQL API
│   ├── src/
│   │   ├── students/     นักเรียน: entity, resolver, service, input
│   │   ├── classrooms/   ห้องเรียน + นักเรียนในห้อง
│   │   ├── teachers/     ครู (ใช้เป็นตัวเลือกครูประจำชั้น)
│   │   ├── master/       ข้อมูลหลัก: คำนำหน้า, เพศ, ระดับชั้น
│   │   ├── common/       ฟังก์ชันใช้ร่วมกัน
│   │   └── schema.gql    GraphQL schema (สร้างอัตโนมัติจากโค้ด)
│   └── .env.example
├── frontend/           React + Ant Design
│   └── src/
│       ├── pages/        หน้านักเรียน, หน้าห้องเรียน
│       ├── components/   ฟอร์มและแผงจัดการนักเรียนในห้อง
│       └── graphql/      query / mutation และ type
├── Report.sql          ข้อ 3: SQL Raw Query
└── README.md
```

## วิธีรันโปรเจกต์

### สิ่งที่ต้องมี

- Node.js **v24** ขึ้นไป (ใช้พัฒนาด้วย v24.16.0)
- เข้าถึงฐานข้อมูล MySQL ของโจทย์ได้ (พอร์ต 3306)

### 1. ติดตั้งแพ็กเกจ

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. ตั้งค่าการเชื่อมต่อฐานข้อมูล

คัดลอก `backend/.env.example` เป็น `backend/.env` แล้วใส่ข้อมูลฐานข้อมูลตามที่ระบุในโจทย์

```bash
cd backend
cp .env.example .env
```

```env
DB_HOST=<server>
DB_PORT=3306
DB_USER=<user>
DB_PASS=<password>
DB_NAME=<database>
```

> `.env` อยู่ใน `.gitignore` รหัสผ่านจึงไม่ถูก commit ขึ้น Git
> Backend ตั้ง `synchronize: false` ไว้ จึง**ไม่แก้โครงสร้างตาราง**ในฐานข้อมูลที่โจทย์เตรียมไว้

### 3. รัน Backend (พอร์ต 3000)

```bash
cd backend
npm run start:dev
```

เมื่อรันสำเร็จ เปิดหน้าทดสอบ GraphQL (GraphiQL) ได้ที่ http://localhost:3000/graphql

### 4. รัน Frontend (พอร์ต 5173)

เปิดอีก Terminal หนึ่ง:

```bash
cd frontend
npm run dev
```

แล้วเปิด **http://localhost:5173**

> ตอนพัฒนา Vite จะส่งต่อคำขอ `/graphql` ไปที่ `http://localhost:3000` ให้อัตโนมัติ (ดู `frontend/vite.config.ts`) จึงต้องรัน backend ไว้ด้วยเสมอ

### Build สำหรับ Production

```bash
cd backend
npm run build
npm run start:prod

cd ../frontend
npm run build      # ได้ไฟล์ static ใน frontend/dist
```

ถ้ามีโฟลเดอร์ `frontend/dist` อยู่ backend จะเสิร์ฟหน้าเว็บให้ด้วย (ใช้ `@nestjs/serve-static`) จึงรันแค่ backend ตัวเดียวแล้วเปิด http://localhost:3000 ได้ทั้งหน้าเว็บและ `/graphql`

## Deploy (Render)

Deploy เป็น Web Service เดียวบน [Render](https://render.com) ตามไฟล์ [render.yaml](render.yaml)

1. Render → **New → Blueprint** → เลือก repository นี้
2. กรอก `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME` (ไม่ได้เก็บไว้ใน Git)
3. Render จะ build frontend → build backend → รัน `npm run start:prod` และ deploy ใหม่อัตโนมัติทุกครั้งที่ push ขึ้น `main`

> แพ็กเกจฟรีของ Render จะหยุดทำงานเมื่อไม่มีคนใช้ประมาณ 15 นาที การเปิดครั้งแรกหลังจากนั้นอาจต้องรอราว 1 นาที

## GraphQL API

Endpoint เดียว: `POST /graphql` (schema เต็มอยู่ที่ [backend/src/schema.gql](backend/src/schema.gql))

| ประเภท | ชื่อ | หน้าที่ |
|---|---|---|
| Query | `students(filter)` | รายชื่อนักเรียน ค้นด้วย `studentCode`, `name`, `gradeLevelId` |
| Query | `student(id)` | นักเรียน 1 คน |
| Mutation | `createStudent` / `updateStudent` / `removeStudent` | เพิ่ม / แก้ / ลบนักเรียน |
| Query | `classrooms(filter)` | รายการห้อง ค้นด้วย `roomNo`, `roomName`, `teacherName`, `academicYear`, `gradeLevelId` |
| Query | `classroom(id)` | ห้อง 1 ห้อง พร้อม `students` ในห้อง |
| Mutation | `createClassroom` / `updateClassroom` / `removeClassroom` | เพิ่ม / แก้ / ลบห้อง |
| Mutation | `addStudentToClassroom` / `removeStudentFromClassroom` | เพิ่มนักเรียนเข้าห้อง / นำออกจากห้อง |
| Query | `prefixes`, `genders`, `gradeLevels`, `teachers` | ตัวเลือกสำหรับ dropdown |

ตัวอย่าง (วางใน GraphiQL ได้เลย):

```graphql
query {
  classrooms(filter: { teacherName: "สมพร" }) {
    roomNo
    roomName
    homeroomTeacher { firstName lastName }
    students { studentCode firstName lastName }
  }
}
```

## Report.sql

รายงานนักเรียน**เพศชาย อายุ 10–12 ปี** พร้อมชื่อห้องเรียนของแต่ละคน: เปิด [Report.sql](Report.sql) แล้วรันในเครื่องมือ MySQL ใดก็ได้

- กรองเพศด้วยรหัส `M` ของตาราง `master_gender` (ไม่ผูกกับ id หรือคำภาษาไทย)
- กรองอายุด้วย**ช่วงของ `birth_date`** แทนการคำนวณอายุทุกแถว จึงใช้ index ได้ (ผลเท่ากับ `TIMESTAMPDIFF(YEAR, ...) BETWEEN 10 AND 12`)
- ห้องเรียนที่แสดงคือห้องของ**ปีการศึกษาปัจจุบัน** (พ.ศ., เริ่มเดือน พ.ค.) ใช้ `LEFT JOIN` เพื่อให้นักเรียนที่ยังไม่มีห้องยังแสดงอยู่
- กรอง `deleted_at IS NULL` ทุกตาราง (soft delete)

## การออกแบบและการจัดการ Edge Case

### หลักการ

- **Resolver รับคำขอ → Service ทำงานจริง** แยกตาม module (students, classrooms, teachers, master)
- **ตรวจข้อมูล 2 ชั้น:** รูปแบบข้อมูลตรวจด้วย class-validator ส่วนกฎทางธุรกิจที่ต้องดูฐานข้อมูลตรวจใน service
- **Soft Delete:** ไม่ลบข้อมูลจริง ใช้ `deleted_at` ตามที่ฐานข้อมูลออกแบบไว้ การนำนักเรียนออกจากห้องจึงเก็บเป็นประวัติการย้ายห้อง
- **Transaction:** การลบที่กระทบหลายตาราง (ลบห้อง, ลบนักเรียน) ทำใน transaction เดียว สำเร็จทั้งหมดหรือไม่เกิดอะไรเลย
- **ป้องกัน N+1:** รายการนักเรียน/ห้องดึงข้อมูลที่เชื่อมกัน (คำนำหน้า เพศ ระดับชั้น ครู) ด้วย JOIN ในคำสั่ง SQL เดียว
- **ป้องกัน SQL Injection:** ทุก query ใช้ parameter binding และ escape อักขระพิเศษของ `LIKE` (`%`, `_`)

### นักเรียน

| กรณี | การจัดการ |
|---|---|
| ช่องบังคับว่าง / มีแต่ช่องว่าง / ยาวเกินคอลัมน์ | ตัดช่องว่างแล้วตรวจก่อนถึง service |
| เลขประจำตัวซ้ำ | ปฏิเสธ รวมถึงเลขของนักเรียนที่ถูกลบไปแล้ว (ไม่นำเลขกลับมาใช้ซ้ำ) |
| id คำนำหน้า / เพศ / ระดับชั้น ไม่มีจริง | ปฏิเสธ (ฐานข้อมูลไม่มี foreign key constraint จึงตรวจใน service) |
| คำนำหน้าไม่ตรงกับเพศ เช่น ด.ช. + หญิง | ปฏิเสธ ทั้งตอนเพิ่มและตอนแก้เฉพาะบางช่อง |
| วันที่ไม่มีจริง (30 ก.พ.) / วันในอนาคต / กรอกปี พ.ศ. | ปฏิเสธ |
| แก้ / ลบ นักเรียนที่ไม่มีหรือถูกลบไปแล้ว | แจ้งว่าไม่พบ |
| ลบนักเรียนที่อยู่ในห้อง | นำออกจากห้องใน transaction เดียวกัน |

### ห้องเรียน

| กรณี | การจัดการ |
|---|---|
| เลขห้องผิดรูปแบบ / ไม่ตรงกับระดับชั้น (เช่น 111 แต่เลือก ม.1) | ปฏิเสธ (รูปแบบ: หลักแรก 1 = ประถม, 2 = มัธยม, หลักสอง = ชั้นปี, หลักสาม = ห้องที่) |
| เลขห้องซ้ำในปีการศึกษาเดียวกัน | ปฏิเสธ (คนละปีใช้เลขเดิมได้) |
| ปีการศึกษาเป็น ค.ศ. | ปฏิเสธ ต้องเป็น พ.ศ. |
| ครูประจำชั้นไม่มีจริง / ประจำชั้น 2 ห้องในปีเดียวกัน | ปฏิเสธ |
| เปลี่ยนปีการศึกษาหรือระดับชั้นของห้องที่มีนักเรียน | ปฏิเสธ ให้นำนักเรียนออกก่อน |
| ลบห้องที่มีนักเรียน | นำนักเรียนทุกคนออกจากห้องใน transaction เดียวกัน |
| เพิ่มนักเรียนที่อยู่ห้องนี้แล้ว / อยู่ห้องอื่นในปีเดียวกัน | ปฏิเสธ (1 คน อยู่ได้ 1 ห้องต่อปีการศึกษา) |
| เพิ่มนักเรียนที่ระดับชั้นไม่ตรงกับห้อง | ปฏิเสธ เฉพาะห้องของปีการศึกษาปัจจุบัน |
| นำออกทั้งที่ไม่ได้อยู่ในห้อง | แจ้งว่าไม่ได้อยู่ในห้อง |

## คำสั่งที่ใช้บ่อย

| คำสั่ง | โฟลเดอร์ | หน้าที่ |
|---|---|---|
| `npm run start:dev` | backend | รัน API แบบรีสตาร์ตอัตโนมัติเมื่อแก้โค้ด |
| `npm run build` | backend | build เป็น JavaScript ใน `dist/` |
| `npm run format` | backend | จัดรูปแบบโค้ดด้วย Prettier |
| `npm run dev` | frontend | รันหน้าเว็บโหมดพัฒนา |
| `npm run build` | frontend | ตรวจ type และ build ไฟล์ static |
| `npm run lint` | frontend | ตรวจโค้ดด้วย oxlint |
