# AI话术内容格式转换功能实现文档

## 概述
本文档描述了将数据库中AI话术记录表的Markdown格式内容转换为HTML格式的功能实现方案。该功能用于支持话术内容的字体颜色和粗细控制需求。

## 功能需求
- 将`Ai_Script_Records`表中`generated_content`字段的Markdown格式内容转换为HTML格式
- 转换规则：将换行符`\n`替换为HTML的`<br>`标签
- 智能判断：如果内容已经是HTML格式则跳过处理
- 支持批量处理，可自定义处理条数
- 确保数据修改的准确性，避免误操作

## 技术方案

### 1. HTML格式判断逻辑
使用正则表达式判断内容是否为HTML格式：
```javascript
const looksLikeHtml = /<[a-z][\s\S]*?>/i.test(str.trim());
```
- 检测是否包含HTML标签（以字母开头的标签）
- 如果匹配则认为是HTML格式，不进行转换
- 如果不匹配则认为是Markdown格式，需要转换

### 2. 转换逻辑
```javascript
function convertMarkdownToHtml(text) {
  const str = String(text == null ? '' : text);
  const looksLikeHtml = /<[a-z][\s\S]*?>/i.test(str.trim());
  return looksLikeHtml ? str : str.replace(/\n/g, '<br>');
}
```

### 3. 数据库操作方案
使用TypeORM进行数据库操作：
- 查询指定数量的记录
- 逐条检查和转换内容
- 批量更新转换后的内容
- 记录转换日志

## 实现细节

### 1. TypeORM实体
使用现有的`AiScriptRecord`实体：
```typescript
@Entity('Ai_Script_Records')
export class AiScriptRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'generated_content', type: 'text' })
  generatedContent: string;
  
  // ... 其他字段
}
```

### 2. 转换服务类
创建专门的转换服务类处理格式转换：
```typescript
@Injectable()
export class ContentFormatConversionService {
  // 转换指定数量的记录
  async convertMarkdownToHtml(limit: number = 5): Promise<ConversionResult>
  
  // 判断是否为HTML格式
  private isHtmlFormat(content: string): boolean
  
  // 执行内容转换
  private convertContent(content: string): string
}
```

### 3. 转换脚本
创建可执行的转换脚本：
```typescript
// scripts/convert-ai-script-content.ts
async function main() {
  const limit = process.argv[2] ? parseInt(process.argv[2]) : 5;
  await conversionService.convertMarkdownToHtml(limit);
}
```

## 安全措施

### 1. 数据备份
- 转换前建议备份相关数据
- 记录转换操作日志

### 2. 精确匹配
- 使用ID精确定位要转换的记录
- 转换前后验证记录ID一致性

### 3. 批量控制
- 默认处理5条记录用于测试
- 支持自定义处理数量
- 避免一次性处理过多数据

### 4. 回滚机制
- 记录转换前的原始内容
- 支持转换失败时的回滚操作

## 使用方法

### 1. 执行转换脚本
```bash
# 转换默认5条记录
npm run convert-script-content

# 转换指定数量记录
npm run convert-script-content 10

# 转换所有记录
npm run convert-script-content all
```

### 2. API接口调用
```typescript
// 通过API接口调用
POST /api/ai-script/convert-content
{
  "limit": 5
}
```

## 预期结果

### 转换前（Markdown格式）：
```
您好！我是您的健康管理师。

根据您的体检报告显示，您的血压为141/86mmHg，略高于正常范围。

建议您注意以下几点：
1. 控制饮食
2. 适量运动
3. 定期监测
```

### 转换后（HTML格式）：
```
您好！我是您的健康管理师。<br><br>根据您的体检报告显示，您的血压为141/86mmHg，略高于正常范围。<br><br>建议您注意以下几点：<br>1. 控制饮食<br>2. 适量运动<br>3. 定期监测
```

## 注意事项

1. **功能范围限制**：本功能仅实现Markdown到HTML的换行符转换，不包含其他格式转换功能
2. **数据安全**：转换前请确保数据库已备份
3. **测试先行**：建议先用少量数据测试转换效果
4. **ID精确性**：确保转换操作只影响指定ID的记录
5. **格式判断**：依赖HTML标签检测，可能存在边界情况

## 技术限制

- 仅处理换行符转换，不支持其他Markdown语法
- HTML格式判断基于简单的正则表达式
- 不支持复杂的格式混合情况
- 转换操作不可逆，需谨慎执行

## 数据库影响

- 影响表：`Ai_Script_Records`
- 影响字段：`generated_content`
- 预计影响记录数：根据指定数量确定
- 操作类型：UPDATE操作

## 开发计划

1. ✅ 需求分析和方案设计
2. 🔄 实现转换服务类
3. ⏳ 创建转换脚本
4. ⏳ 添加API接口
5. ⏳ 编写单元测试
6. ⏳ 生产环境部署

---

**重要提醒**：本功能严格按照需求实现，仅包含Markdown到HTML的换行符转换功能，不包含任何额外功能或格式处理。
