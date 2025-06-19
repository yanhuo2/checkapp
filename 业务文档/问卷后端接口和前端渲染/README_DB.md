# 经期健康管理系统数据库说明文档

## 数据库表概览

本数据库主要用于经期健康管理系统，包含以下几个主要部分：

1. 用户信息管理（survey_users）
2. 问卷和健康检查文件管理（survey_md_files, survey_HealthReport_MD_files）
3. 用户调查问卷响应（survey_responses）
4. 分析结果管理（survey_dify_results, survey_dify_sections）
5. 处理状态跟踪（survey_process_status）
6. 健康报告和视频管理（survey_check_report, survey_video）

## 表关系图

```
survey_users
    |
    |-- survey_responses (1:1)
    |-- survey_check_report (1:1)
    |-- survey_process_status (1:N)
    |    |
    |    |-- survey_md_files (通过questionnaire_md_id和health_check_md_id)
    |    |-- survey_dify_results (通过dify_result_id)
    |
    |-- Customer (通过Customer_ID)

survey_md_files
    |
    |-- survey_dify_results (通过questionnaire_md_id和health_check_md_id)

survey_HealthReport_MD_files
    |
    |-- Customer (通过customer_id)
    |-- Orders (通过order_id)

survey_dify_results
    |
    |-- survey_dify_sections (1:N)
```

## 表详细说明

### survey_users

用户基本信息表，存储系统用户的基本信息。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| name | varchar(255) | 用户姓名 |
| phone | varchar(20) | 用户电话号码 |
| Customer_ID | int | 关联到Customer表的ID |
| created_at | datetime | 创建时间 |

### survey_md_files

问卷和健康检查的Markdown文件存储表。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| file_type | enum | 文件类型：'questionnaire'(问卷)或'health_check'(健康检查) |
| content | text | 文件内容 |
| customer_id | int | 客户ID |
| order_id | int | 订单ID |
| eligible_check | int | 资格检查标志，默认为0 |
| program_eligible | int | 项目资格标志 |
| unqualify_reason | varchar(255) | 不合格原因 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### survey_HealthReport_MD_files

健康报告的Markdown文件存储表，与Customer和Orders表关联。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| file_type | enum | 文件类型：'questionnaire'(问卷)或'health_check'(健康检查) |
| content | text | MD文件的内容 |
| customer_id | int | Customer表中的ID |
| order_id | int | 总表中的order_id，如果是调查问卷，可能为空。如果是体检报告，不为空 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### survey_dify_results

问卷和健康检查分析结果表。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| questionnaire_md_id | int | 关联的问卷MD文件ID |
| health_check_md_id | int | 关联的健康检查MD文件ID |
| result_content | text | 结果内容 |
| analysis_summary | text | 分析摘要 |
| analysis_details | longtext | 分析详情 |
| created_at | timestamp | 创建时间 |

### survey_dify_sections

分析结果的各个部分，与survey_dify_results表关联。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| dify_result_id | int | 关联的分析结果ID |
| section_name | varchar(255) | 部分名称 |
| section_content | text | 部分内容 |
| created_at | timestamp | 创建时间 |
| md_id | int | 关联的MD文件ID |

### survey_process_status

处理状态跟踪表，记录用户问卷和健康检查的处理状态。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| user_id | int | 用户ID |
| questionnaire_status | enum | 问卷状态：'pending'(待处理)或'completed'(已完成) |
| health_check_status | enum | 健康检查状态：'pending'(待处理)或'completed'(已完成) |
| dify_analysis_status | enum | 分析状态：'pending'(待处理)或'completed'(已完成) |
| questionnaire_md_id | int | 关联的问卷MD文件ID |
| health_check_md_id | int | 关联的健康检查MD文件ID |
| dify_result_id | int | 关联的分析结果ID |
| last_check_time | timestamp | 最后检查时间 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### survey_check_report

健康检查报告表，存储用户健康检查报告的URL。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| user_id | int | 用户ID |
| report_url | varchar(512) | 报告URL |
| create_time | datetime | 创建时间 |

### survey_responses

用户调查问卷响应表，存储用户对健康调查问卷的回答。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| user_id | int | 用户ID |
| birth_date | date | 出生日期 |
| height | decimal(5,2) | 身高 |
| weight | decimal(5,2) | 体重 |
| waist | decimal(5,2) | 腰围 |
| is_menopause | tinyint(1) | 是否绝经 |
| last_period_date | date | 最后一次月经日期 |
| cycle_disorder | varchar(50) | 周期紊乱情况 |
| disorder_frequency | varchar(50) | 紊乱频率 |
| cycle_length | varchar(50) | 周期长度 |
| period_length | varchar(50) | 经期长度 |
| menstrual_volume | varchar(50) | 月经量 |
| disease_type | varchar(50) | 疾病类型 |
| disease_name | varchar(100) | 疾病名称 |
| hot_flash | varchar(50) | 潮热 |
| diarrhea | varchar(50) | 腹泻 |
| insomnia | varchar(50) | 失眠 |
| palpitation | varchar(50) | 心悸 |
| depression | varchar(50) | 抑郁 |
| tension | varchar(50) | 紧张 |
| impulsivity | varchar(50) | 冲动 |
| headache | varchar(50) | 头痛 |
| dizziness | varchar(50) | 头晕 |
| digestive_infection | varchar(50) | 消化道感染 |
| sexual_life | varchar(50) | 性生活 |
| uterus_removed | tinyint(1) | 子宫切除 |
| breast_benign_lesions | tinyint(1) | 乳腺良性病变 |
| uterine_fibroids | tinyint(1) | 子宫肌瘤 |
| endometriosis | tinyint(1) | 子宫内膜异位症 |
| endometrial_hyperplasia | tinyint(1) | 子宫内膜增生 |
| gallstones | tinyint(1) | 胆结石 |
| epilepsy | tinyint(1) | 癫痫 |
| migraine | tinyint(1) | 偏头痛 |
| asthma | tinyint(1) | 哮喘 |
| meningioma | tinyint(1) | 脑膜瘤 |
| lupus | tinyint(1) | 狼疮 |
| hypertension | tinyint(1) | 高血压 |
| diabetes | tinyint(1) | 糖尿病 |
| rheumatoid_arthritis | tinyint(1) | 类风湿性关节炎 |
| porphyria | tinyint(1) | 卟啉症 |
| otosclerosis | tinyint(1) | 耳硬化症 |
| unexplained_vaginal_bleeding | tinyint(1) | 不明原因阴道出血 |
| breast_cancer | tinyint(1) | 乳腺癌 |
| ovarian_cancer | tinyint(1) | 卵巢癌 |
| endometrial_cancer | tinyint(1) | 子宫内膜癌 |
| other_cancer | varchar(100) | 其他癌症 |
| thrombosis_family_history | tinyint(1) | 血栓家族史 |
| breast_cancer_family_history | tinyint(1) | 乳腺癌家族史 |
| created_at | datetime | 创建时间 |

### survey_video

视频信息表，存储与系统相关的视频信息。

| 字段 | 类型 | 说明 |
|------|------|------|
| feedId | varchar(255) | 主键，视频ID |
| finderUserName | varchar(255) | 发现者用户名 |
| image | varchar(512) | 图片URL |
| text | text | 文本内容 |
| created_at | datetime | 创建时间 |

## 外键关系

1. survey_HealthReport_MD_files.customer_id -> Customer.id
2. survey_HealthReport_MD_files.order_id -> Orders.id
3. survey_dify_results.questionnaire_md_id -> survey_md_files.id
4. survey_dify_results.health_check_md_id -> survey_md_files.id
5. survey_dify_sections.dify_result_id -> survey_dify_results.id
6. survey_process_status.user_id -> survey_users.id
7. survey_process_status.questionnaire_md_id -> survey_md_files.id
8. survey_process_status.health_check_md_id -> survey_md_files.id
9. survey_process_status.dify_result_id -> survey_dify_results.id
10. survey_check_report.user_id -> survey_users.id (ON DELETE CASCADE)
11. survey_responses.user_id -> survey_users.id (ON DELETE CASCADE)
12. survey_users.Customer_ID -> Customer.ID

## 注意事项

1. survey_md_files 和 survey_HealthReport_MD_files 表存储类似的内容，但后者与 Customer 和 Orders 表有外键关联。
2. survey_responses 表包含大量健康相关字段，用于详细记录用户的健康状况和月经周期信息。
3. survey_process_status 表用于跟踪整个处理流程的状态，包括问卷填写、健康检查和分析结果。
4. 对于 survey_check_report 和 survey_responses 表，当删除用户时，相关记录也会被级联删除。