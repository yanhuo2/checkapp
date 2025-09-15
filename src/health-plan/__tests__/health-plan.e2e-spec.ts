import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { HealthPlanModule } from '../health-plan.module';
import { HealthPlan, HealthPlanStatus, HealthPlanType } from '../entities/health-plan.entity';
import { CreateHealthPlanDto } from '../dto/create-health-plan.dto';
import { AiGenerationDto } from '../dto/ai-generation.dto';

describe('HealthPlanController (e2e)', () => {
  let app: INestApplication;
  let healthPlanRepository: any;

  const testDatabaseConfig = {
    type: 'sqlite',
    database: ':memory:',
    entities: [HealthPlan],
    synchronize: true,
    logging: false,
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        TypeOrmModule.forRoot(testDatabaseConfig),
        HealthPlanModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 获取仓库实例
    healthPlanRepository = moduleFixture.get('HealthPlanRepository');
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // 清空数据库
    await healthPlanRepository.clear();
  });

  describe('/api/health-plan (POST)', () => {
    it('应该成功创建健康管理方案', async () => {
      const createDto: CreateHealthPlanDto = {
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '心血管健康管理方案',
        content: '这是心血管健康管理方案的内容',
        createdBy: '医生A',
        updatedBy: '医生A',
      };

      const response = await request(app.getHttpServer())
        .post('/api/health-plan')
        .send(createDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.customerId).toBe(createDto.customerId);
      expect(response.body.type).toBe(createDto.type);
      expect(response.body.title).toBe(createDto.title);
      expect(response.body.content).toBe(createDto.content);
      expect(response.body.status).toBe(HealthPlanStatus.DRAFT);
      expect(response.body.version).toBe(1);
      expect(response.body.createdBy).toBe(createDto.createdBy);
      expect(response.body.updatedBy).toBe(createDto.updatedBy);
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('缺少必填字段时应该返回400错误', async () => {
      const invalidDto = {
        customerId: 1,
        // 缺少 type, title, content 等必填字段
      };

      await request(app.getHttpServer())
        .post('/api/health-plan')
        .send(invalidDto)
        .expect(400);
    });
  });

  describe('/api/health-plan (GET)', () => {
    it('应该成功获取所有健康管理方案', async () => {
      // 创建测试数据
      const testPlans = [
        {
          customerId: 1,
          type: HealthPlanType.CARDIOVASCULAR,
          title: '心血管方案1',
          content: '内容1',
          createdBy: '医生A',
          updatedBy: '医生A',
        },
        {
          customerId: 2,
          type: HealthPlanType.CANCER,
          title: '肿瘤方案1',
          content: '内容2',
          createdBy: '医生B',
          updatedBy: '医生B',
        },
      ];

      for (const plan of testPlans) {
        await healthPlanRepository.save(plan);
      }

      const response = await request(app.getHttpServer())
        .get('/api/health-plan')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('title');
    });
  });

  describe('/api/health-plan/:id (GET)', () => {
    it('应该成功根据ID获取健康管理方案', async () => {
      // 创建测试数据
      const testPlan = await healthPlanRepository.save({
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '心血管方案',
        content: '方案内容',
        createdBy: '医生A',
        updatedBy: '医生A',
      });

      const response = await request(app.getHttpServer())
        .get(`/api/health-plan/${testPlan.id}`)
        .expect(200);

      expect(response.body.id).toBe(testPlan.id);
      expect(response.body.title).toBe(testPlan.title);
      expect(response.body.content).toBe(testPlan.content);
    });

    it('方案不存在时应该返回404错误', async () => {
      await request(app.getHttpServer())
        .get('/api/health-plan/999')
        .expect(404);
    });
  });

  describe('/api/health-plan/customer/:customerId (GET)', () => {
    it('应该成功根据客户ID获取健康管理方案', async () => {
      // 创建测试数据
      const testPlans = [
        {
          customerId: 1,
          type: HealthPlanType.CARDIOVASCULAR,
          title: '心血管方案1',
          content: '内容1',
          createdBy: '医生A',
          updatedBy: '医生A',
        },
        {
          customerId: 1,
          type: HealthPlanType.CANCER,
          title: '肿瘤方案1',
          content: '内容2',
          createdBy: '医生A',
          updatedBy: '医生A',
        },
        {
          customerId: 2,
          type: HealthPlanType.METABOLISM,
          title: '代谢方案1',
          content: '内容3',
          createdBy: '医生B',
          updatedBy: '医生B',
        },
      ];

      for (const plan of testPlans) {
        await healthPlanRepository.save(plan);
      }

      const response = await request(app.getHttpServer())
        .get('/api/health-plan/customer/1')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
      expect(response.body.every((plan: any) => plan.customerId === 1)).toBe(true);
    });
  });

  describe('/api/health-plan/customer/:customerId/type/:type (GET)', () => {
    it('应该成功根据客户ID和方案类型获取健康管理方案', async () => {
      // 创建测试数据
      const testPlans = [
        {
          customerId: 1,
          type: HealthPlanType.CARDIOVASCULAR,
          title: '心血管方案1',
          content: '内容1',
          createdBy: '医生A',
          updatedBy: '医生A',
        },
        {
          customerId: 1,
          type: HealthPlanType.CARDIOVASCULAR,
          title: '心血管方案2',
          content: '内容2',
          createdBy: '医生A',
          updatedBy: '医生A',
        },
        {
          customerId: 1,
          type: HealthPlanType.CANCER,
          title: '肿瘤方案1',
          content: '内容3',
          createdBy: '医生A',
          updatedBy: '医生A',
        },
      ];

      for (const plan of testPlans) {
        await healthPlanRepository.save(plan);
      }

      const response = await request(app.getHttpServer())
        .get('/api/health-plan/customer/1/type/cardiovascular')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
      expect(response.body.every((plan: any) => 
        plan.customerId === 1 && plan.type === HealthPlanType.CARDIOVASCULAR
      )).toBe(true);
    });
  });

  describe('/api/health-plan/customer/:customerId/latest (GET)', () => {
    it('应该成功获取客户最新的健康管理方案', async () => {
      // 创建测试数据
      const testPlans = [
        {
          customerId: 1,
          type: HealthPlanType.CARDIOVASCULAR,
          title: '心血管方案1',
          content: '内容1',
          createdBy: '医生A',
          updatedBy: '医生A',
          createdAt: new Date('2024-01-01'),
        },
        {
          customerId: 1,
          type: HealthPlanType.CANCER,
          title: '肿瘤方案1',
          content: '内容2',
          createdBy: '医生A',
          updatedBy: '医生A',
          createdAt: new Date('2024-01-02'),
        },
      ];

      for (const plan of testPlans) {
        await healthPlanRepository.save(plan);
      }

      const response = await request(app.getHttpServer())
        .get('/api/health-plan/customer/1/latest')
        .expect(200);

      expect(response.body.id).toBe(testPlans[1].id);
      expect(response.body.title).toBe(testPlans[1].title);
    });
  });

  describe('/api/health-plan/:id (PUT)', () => {
    it('应该成功更新健康管理方案', async () => {
      // 创建测试数据
      const testPlan = await healthPlanRepository.save({
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '原标题',
        content: '原内容',
        createdBy: '医生A',
        updatedBy: '医生A',
      });

      const updateData = {
        title: '更新后的标题',
        content: '更新后的内容',
        updatedBy: '医生B',
      };

      const response = await request(app.getHttpServer())
        .put(`/api/health-plan/${testPlan.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe(updateData.title);
      expect(response.body.content).toBe(updateData.content);
      expect(response.body.updatedBy).toBe(updateData.updatedBy);
    });
  });

  describe('/api/health-plan/:id (DELETE)', () => {
    it('应该成功删除健康管理方案', async () => {
      // 创建测试数据
      const testPlan = await healthPlanRepository.save({
        customerId: 1,
        type: HealthPlanType.CARDIOVASCULAR,
        title: '要删除的方案',
        content: '内容',
        createdBy: '医生A',
        updatedBy: '医生A',
      });

      const response = await request(app.getHttpServer())
        .delete(`/api/health-plan/${testPlan.id}`)
        .expect(200);

      expect(response.body.message).toBe('健康管理方案删除成功');

      // 验证方案已被删除
      await request(app.getHttpServer())
        .get(`/api/health-plan/${testPlan.id}`)
        .expect(404);
    });
  });

  describe('/api/health-plan/admin/test (GET)', () => {
    it('应该成功执行冒烟测试', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/health-plan/admin/test')
        .expect(200);

      expect(response.body.message).toBe('健康管理方案服务运行正常');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  // 注意：AI生成功能的测试需要模拟外部服务，这里只测试基本结构
  describe('/api/health-plan/generate (POST)', () => {
    it('客户ID或客户姓名为空时应该返回400错误', async () => {
      const aiGenerationDto: AiGenerationDto = {
        planType: HealthPlanType.CARDIOVASCULAR,
        includeDiagnosis: true,
        includeLifestyle: true,
        includeFollowup: false,
      };

      await request(app.getHttpServer())
        .post('/api/health-plan/generate')
        .query({ customerId: '', customerName: '' })
        .send(aiGenerationDto)
        .expect(400);
    });
  });
});
