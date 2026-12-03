import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { join } from 'node:path';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { StudentsModule } from './students/students.module.js';
import { MasterModule } from './master/master.module.js';
import { TeachersModule } from './teachers/teachers.module.js';
import { ClassroomsModule } from './classrooms/classrooms.module.js';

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

    StudentsModule,
    MasterModule,
    TeachersModule,
    ClassroomsModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
