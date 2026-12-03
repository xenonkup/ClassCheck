import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ServeStaticModule } from '@nestjs/serve-static';
import { StudentsModule } from './students/students.module.js';
import { MasterModule } from './master/master.module.js';
import { TeachersModule } from './teachers/teachers.module.js';
import { ClassroomsModule } from './classrooms/classrooms.module.js';

// หน้าเว็บที่ build แล้ว (frontend/dist) ตอน deploy ให้ backend เสิร์ฟหน้าเว็บด้วย
// จะได้มี server เดียว URL เดียว ตอนพัฒนายังไม่มีโฟลเดอร์นี้ จึงไม่เปิดส่วนนี้ (ใช้ Vite แทน)
const FRONTEND_DIST = join(process.cwd(), '..', 'frontend', 'dist');

@Module({
  imports: [
    // 1) อ่านไฟล์ .env ใช้ได้ทั้งแอป
    ConfigModule.forRoot({ isGlobal: true }),

    // 2) ต่อฐานข้อมูล โดยเอาค่ามาจาก .env
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT', 3306)),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false,

        extra: {
          enableKeepAlive: true,
          keepAliveInitialDelay: 10_000,
          idleTimeout: 20_000,
          maxIdle: 2,
        },
      }),
    }),

    // 3) เปิดใช้ GraphQL
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      graphiql: true,
    }),

    // 4) เสิร์ฟหน้าเว็บ React (เฉพาะเมื่อ build frontend แล้ว)
    ...(existsSync(FRONTEND_DIST)
      ? [
          ServeStaticModule.forRoot({
            rootPath: FRONTEND_DIST,
            exclude: ['/graphql'],
          }),
        ]
      : []),

    StudentsModule,
    MasterModule,
    TeachersModule,
    ClassroomsModule,
  ],
})
export class AppModule {}
