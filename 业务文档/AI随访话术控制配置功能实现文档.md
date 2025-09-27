# AI随访话术控制配置功能实现文档

## 概述
本文档描述了AI随访话术生成控制配置功能的技术实现方案。该功能用于控制AI随访话术生成的开关，支持全局控制和按随访类型控制两种模式。

## 功能需求
- 支持全局AI话术生成开关控制
- 支持按随访类型的AI话术生成开关控制
- 提供配置查询和更新接口
- 简单的0/1布尔值控制

## 数据库设计

### AI话术配置表 (Ai_Script_Config)

```sql
CREATE TABLE Ai_Script_Config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    config_type VARCHAR(20) NOT NULL COMMENT '配置类型：global=全局控制，followup_type=按随访类型控制',
    followup_type_id BIGINT NULL COMMENT '随访类型ID，当config_type=followup_type时使用',
    is_enabled TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否启用AI话术生成：0=禁用，1=启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_config_type (config_type),
    INDEX idx_followup_type_id (followup_type_id),
    UNIQUE KEY uk_config_type_followup_type (config_type, followup_type_id),
    
    FOREIGN KEY (followup_type_id) REFERENCES Followup_Task_Dict(id) ON DELETE CASCADE
) COMMENT='AI话术配置表';
```

### 表关系说明
- `followup_type_id` 外键关联 `Followup_Task_Dict.id`
- 全局配置记录：`config_type='global'`, `followup_type_id=NULL`
- 随访类型配置记录：`config_type='followup_type'`, `followup_type_id=具体ID`
- 唯一约束确保同一配置类型和随访类型组合只有一条记录

## TypeORM实体设计

### AiScriptConfig实体

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('Ai_Script_Config')
@Index(['configType', 'followupTypeId'], { unique: true })
export class AiScriptConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ 
    name: 'config_type', 
    type: 'varchar', 
    length: 20,
    comment: '配置类型：global=全局控制，followup_type=按随访类型控制'
  })
  configType: string;

  @Column({ 
    name: 'followup_type_id', 
    type: 'bigint', 
    nullable: true,
    comment: '随访类型ID，当config_type=followup_type时使用'
  })
  followupTypeId: number;

  @Column({ 
    name: 'is_enabled', 
    type: 'tinyint', 
    width: 1, 
    default: 0,
    comment: '是否启用AI话术生成：0=禁用，1=启用'
  })
  isEnabled: number;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;
}
```

## DTO设计

### 查询DTO

```typescript
import { IsOptional, IsIn, IsNumber } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class QueryAiScriptConfigDto {
  @ApiProperty({ 
    description: '配置类型', 
    enum: ['global', 'followup_type'],
    required: false
  })
  @IsOptional()
  @IsIn(['global', 'followup_type'])
  configType?: string;

  @ApiProperty({ 
    description: '随访类型ID', 
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  followupTypeId?: number;
}
```

### 创建/更新DTO

```typescript
import { IsNotEmpty, IsIn, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAiScriptConfigDto {
  @ApiProperty({ 
    description: '配置类型', 
    enum: ['global', 'followup_type'] 
  })
  @IsNotEmpty()
  @IsIn(['global', 'followup_type'])
  configType: string;

  @ApiProperty({ 
    description: '随访类型ID，当configType为followup_type时必填',
    required: false
  })
  @IsOptional()
  @IsNumber()
  followupTypeId?: number;

  @ApiProperty({ 
    description: '是否启用：0=禁用，1=启用',
    enum: [0, 1]
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  isEnabled: number;
}

export class UpdateAiScriptConfigDto extends CreateAiScriptConfigDto {}
```

## 服务层设计

### AiScriptConfigService

```typescript
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiScriptConfig } from './entities/ai-script-config.entity';
import { CreateAiScriptConfigDto, UpdateAiScriptConfigDto, QueryAiScriptConfigDto } from './dto';

@Injectable()
export class AiScriptConfigService {
  constructor(
    @InjectRepository(AiScriptConfig)
    private readonly aiScriptConfigRepository: Repository<AiScriptConfig>,
  ) {}

  /**
   * 创建AI话术配置
   */
  async create(createDto: CreateAiScriptConfigDto): Promise<AiScriptConfig> {
    // 验证业务逻辑
    this.validateConfigData(createDto);
    
    const config = this.aiScriptConfigRepository.create(createDto);
    return await this.aiScriptConfigRepository.save(config);
  }

  /**
   * 查询所有配置
   */
  async findAll(queryDto?: QueryAiScriptConfigDto): Promise<AiScriptConfig[]> {
    const where: any = {};
    
    if (queryDto?.configType) {
      where.configType = queryDto.configType;
    }
    
    if (queryDto?.followupTypeId) {
      where.followupTypeId = queryDto.followupTypeId;
    }
    
    return await this.aiScriptConfigRepository.find({
      where,
      order: { id: 'ASC' }
    });
  }

  /**
   * 根据ID查询配置
   */
  async findOne(id: number): Promise<AiScriptConfig> {
    const config = await this.aiScriptConfigRepository.findOne({ where: { id } });
    if (!config) {
      throw new NotFoundException(`配置ID ${id} 不存在`);
    }
    return config;
  }

  /**
   * 更新配置
   */
  async update(id: number, updateDto: UpdateAiScriptConfigDto): Promise<AiScriptConfig> {
    const existingConfig = await this.findOne(id);
    this.validateConfigData(updateDto);
    
    await this.aiScriptConfigRepository.update(id, updateDto);
    return await this.findOne(id);
  }

  /**
   * 删除配置
   */
  async remove(id: number): Promise<void> {
    const config = await this.findOne(id);
    await this.aiScriptConfigRepository.remove(config);
  }

  /**
   * 验证配置数据
   */
  private validateConfigData(dto: CreateAiScriptConfigDto | UpdateAiScriptConfigDto): void {
    if (dto.configType === 'followup_type' && !dto.followupTypeId) {
      throw new BadRequestException('当配置类型为followup_type时，followupTypeId不能为空');
    }
    
    if (dto.configType === 'global' && dto.followupTypeId) {
      throw new BadRequestException('当配置类型为global时，followupTypeId必须为空');
    }
  }
}
```

## 控制器设计

### AiScriptConfigController

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AiScriptConfigService } from './ai-script-config.service';
import { CreateAiScriptConfigDto, UpdateAiScriptConfigDto, QueryAiScriptConfigDto } from './dto';

@ApiTags('ai-script-config')
@Controller('api/ai-script-config')
export class AiScriptConfigController {
  constructor(private readonly aiScriptConfigService: AiScriptConfigService) {}

  @Post()
  @ApiOperation({ summary: '创建AI话术配置' })
  @ApiResponse({ status: 201, description: '创建成功' })
  @ApiResponse({ status: 400, description: '参数错误' })
  async create(@Body() createDto: CreateAiScriptConfigDto) {
    try {
      return await this.aiScriptConfigService.create(createDto);
    } catch (error) {
      throw new HttpException(
        `创建配置失败: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get()
  @ApiOperation({ summary: '查询AI话术配置列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async findAll(@Query() queryDto: QueryAiScriptConfigDto) {
    return await this.aiScriptConfigService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询AI话术配置' })
  @ApiResponse({ status: 200, description: '查询成功' })
  @ApiResponse({ status: 404, description: '配置不存在' })
  async findOne(@Param('id') id: string) {
    return await this.aiScriptConfigService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新AI话术配置' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '配置不存在' })
  async update(@Param('id') id: string, @Body() updateDto: UpdateAiScriptConfigDto) {
    try {
      return await this.aiScriptConfigService.update(+id, updateDto);
    } catch (error) {
      throw new HttpException(
        `更新配置失败: ${error.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除AI话术配置' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '配置不存在' })
  async remove(@Param('id') id: string) {
    await this.aiScriptConfigService.remove(+id);
    return { message: '删除成功' };
  }
}
```

## 模块设计

### AiScriptConfigModule

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiScriptConfigService } from './ai-script-config.service';
import { AiScriptConfigController } from './ai-script-config.controller';
import { AiScriptConfig } from './entities/ai-script-config.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AiScriptConfig])],
  controllers: [AiScriptConfigController],
  providers: [AiScriptConfigService],
  exports: [AiScriptConfigService],
})
export class AiScriptConfigModule {}
```

## 数据库迁移

### 迁移文件

```typescript
import { MigrationInterface, QueryRunner, Table, Index, TableForeignKey } from 'typeorm';

export class CreateAiScriptConfigTable1737400000000 implements MigrationInterface {
  name = 'CreateAiScriptConfigTable1737400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'Ai_Script_Config',
        columns: [
          {
            name: 'id',
            type: 'bigint',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
            comment: '主键ID',
          },
          {
            name: 'config_type',
            type: 'varchar',
            length: '20',
            isNullable: false,
            comment: '配置类型：global=全局控制，followup_type=按随访类型控制',
          },
          {
            name: 'followup_type_id',
            type: 'bigint',
            isNullable: true,
            comment: '随访类型ID，当config_type=followup_type时使用',
          },
          {
            name: 'is_enabled',
            type: 'tinyint',
            width: 1,
            default: 0,
            isNullable: false,
            comment: '是否启用AI话术生成：0=禁用，1=启用',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 创建索引
    await queryRunner.createIndex(
      'Ai_Script_Config',
      new Index('idx_config_type', ['config_type']),
    );

    await queryRunner.createIndex(
      'Ai_Script_Config',
      new Index('idx_followup_type_id', ['followup_type_id']),
    );

    await queryRunner.createIndex(
      'Ai_Script_Config',
      new Index('uk_config_type_followup_type', ['config_type', 'followup_type_id'], {
        isUnique: true,
      }),
    );

    // 创建外键约束
    await queryRunner.createForeignKey(
      'Ai_Script_Config',
      new TableForeignKey({
        columnNames: ['followup_type_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'Followup_Task_Dict',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('Ai_Script_Config');
  }
}
```

## API接口文档

### 1. 创建配置
- **URL**: `POST /api/ai-script-config`
- **请求体**:
```json
{
  "configType": "global",
  "followupTypeId": null,
  "isEnabled": 1
}
```

### 2. 查询配置列表
- **URL**: `GET /api/ai-script-config`
- **查询参数**: `configType`, `followupTypeId`
- **响应**:
```json
[
  {
    "id": 1,
    "configType": "global",
    "followupTypeId": null,
    "isEnabled": 1,
    "createdAt": "2025-01-21T10:00:00.000Z",
    "updatedAt": "2025-01-21T10:00:00.000Z"
  }
]
```

### 3. 查询单个配置
- **URL**: `GET /api/ai-script-config/:id`

### 4. 更新配置
- **URL**: `PUT /api/ai-script-config/:id`

### 5. 删除配置
- **URL**: `DELETE /api/ai-script-config/:id`

## 文件结构
```
src/ai-script-config/
├── dto/
│   ├── create-ai-script-config.dto.ts
│   ├── update-ai-script-config.dto.ts
│   ├── query-ai-script-config.dto.ts
│   └── index.ts
├── entities/
│   └── ai-script-config.entity.ts
├── ai-script-config.controller.ts
├── ai-script-config.service.ts
└── ai-script-config.module.ts

migrations/
└── 1737400000000-CreateAiScriptConfigTable.ts
```

## 注意事项
1. 本功能仅实现配置的CRUD操作，不包含与现有AI话术生成逻辑的集成
2. 外部程序可通过提供的API接口查询和管理配置
3. 数据库表设计支持扩展，可轻松添加更多配置选项
4. 遵循NestJS和TypeORM最佳实践
5. 包含完整的参数验证和错误处理
