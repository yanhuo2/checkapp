# 数据库表结构及关系说明

## 表结构概述

本文档描述了check_in_app数据库中的主要表结构及其关系。重点关注以下表：Customer、Customer_Phone、Exam、Exam_Details、Order_Exam、Order_Review、Order_Summary、Orders、Physical_Exam_Record、Review、Summary。

## 表关系图

```
Customer <---> Customer_Phone (N:N)
       ^
       |
       v
     Orders <---> Order_Exam <---> Exam <---> Exam_Details
       |           
       |---> Order_Review <---> Review
       |
       |---> Order_Summary <---> Summary
       |
       v
Physical_Exam_Record
```

## 详细表结构

### 1. Customer（客户表）
- `ID`: int (主键，自增)
- `Customer_Number`: varchar(50) (客户身份证号码)
- `name`: varchar(100) (姓名)
- `gender`: varchar(10) (性别)
- `birthday`: date (生日)
- `status`: int (状态)
- `email`: varchar(100) (邮箱)
- `address`: varchar(255) (地址)
- `occupation`: varchar(50) (职业)
- `marital_status`: tinyint (婚姻状况)
- `insurance_type`: tinyint (医保类型)
- `blood_type`: varchar(10) (血型)
- `emergency_contact`: varchar(50) (紧急联系人)
- `emergency_phone`: varchar(50) (紧急联系电话)

### 2. Customer_Phone（客户手机号码表）
- `ID`: int (主键，自增)
- `Customer_ID`: int (外键，关联Customer表的ID)
- `Phone`: varchar(50) (客户手机号码)

### 3. Orders（订单表）
- `ID`: int (主键，自增)
- `OrderID`: varchar(50) (订单ID，唯一索引，外部数据ID,非外键)
- `Customer_ID`: int (外键，关联Customer表的ID)
- `Order_Code`: varchar(50) (订单号)
- `Order_Time`: datetime (订单日期)
- `Order_Type`: varchar(255) (订单类型)
- `Check_Group_ID`: varchar(50) (团检组织ID)
- `Check_Group_Name`: varchar(255) (团检组织名称)
- `hospital_id`: int (医院ID)
- `system_id`: int (系统ID)
- `api_id`: int (接口ID)

### 4. Exam（检查项目表）
- `ID`: int (主键，自增)
- `Order_ID`: varchar(100) (订单ID外部数据ID,非外键)
- `Exam_ID`: varchar(255) (检查项目编码，唯一索引，外部数据ID,非外键)
- `Exam_Name`: varchar(255) (检查项目名称)
- `Report_Datetime`: datetime (报告时间)
- `Review_Datetime`: datetime (审核时间)
- `hospital_id`: int (医院ID)
- `system_id`: int (医院系统类型)
- `api_id`: int (医院系统接口)
- `Created_at`: timestamp (创建时间)
- `Updated_at`: timestamp (更新时间)
- `ReportURL`: varchar(255) (电子报告)

### 5. Exam_Details（检查项目详情表）
- `ID`: int (主键，自增)
- `Order_ID`: int (订单ID)
- `Exam_Main_ID`: int (外键，关联Exam表的ID)
- `Item_Name`: varchar(255) (检查子项目)
- `Text_Value`: longtext (检验结果描述)
- `Diagnosis`: varchar(255) (诊断结论)
- `Unit`: varchar(255) (单位)
- `Ref_Range`: varchar(255) (参考范围)
- `Hint`: varchar(255) (提示)
- `Result_Flag`: varchar(255) (值标识)
- `Is_Risk`: tinyint(1) (是否阳性)
- `Sort`: int (排序)
- `hospital_id`: int (医院ID)
- `system_id`: int (医院系统类型)
- `api_id`: int (医院系统接口)

### 6. Order_Exam（订单与检查项目关联表）
- `ID`: int (主键，自增)
- `OrderID`: int (外键，关联Orders表的ID)
- `ExamID`: int (外键，关联Exam表的ID)
- `hospital_id`: int (医院ID)
- `system_id`: int (系统ID)
- `api_id`: int (接口ID)

### 7. Review（电子报告表）
- `ID`: int (主键，自增)
- `reviewId`: varchar(50) (电子报告外部数据ID,非外键)
- `ReportName`: varchar(255) (电子报告名称)
- `ReportURL`: text (电子报告URL)
- `hospital_id`: int (医院ID)
- `system_id`: int (系统ID)
- `api_id`: int (接口ID)
- `Status`: varchar(255) (电子报告状态)
- `version`: varchar(255) (版本)
- `generateDateTime`: datetime (创建时间)

### 8. Order_Review（订单与电子报告关联表）
- `ID`: int (主键，自增)
- `OrderID`: int (外键，关联Orders表的ID)
- `ReviewID`: int (外键，关联Review表的ID)
- `hospital_id`: int (医院ID)
- `system_id`: int (系统ID)
- `api_id`: int (接口ID)

### 9. Summary（总检小结表）
- `ID`: int (主键，自增)
- `summaryID`: varchar(50) (总检小结ID外部数据ID,非外键)
- `diagnosisCode`: varchar(200) (诊断编码)
- `diagnosisName`: varchar(200) (诊断名称)
- `summaryAdvise`: longtext (总检建议)
- `consultAdvise`: longtext (咨询建议)
- `hospital_id`: int (医院ID)
- `system_id`: int (系统ID)
- `api_id`: int (接口ID)
- `create_time`: datetime (创建时间)

### 10. Order_Summary（订单与总检小结关联表）
- `ID`: int (主键，自增)
- `OrderID`: int (外键，关联Orders表的ID)
- `SummaryID`: int (外键，关联Summary表的ID)
- `hospital_id`: int (医院ID)
- `system_id`: int (系统ID)
- `api_id`: int (接口ID)

### 11. Physical_Exam_Record（体检记录表）
- `ID`: int (主键，自增)
- `Customer_ID`: int (外键，关联Customer表的ID)
- `Order_ID`: int (外键，关联Orders表的ID)
- `exam_date`: datetime (体检时间)
- `height`: decimal(5,1) (身高cm)
- `weight`: decimal(5,1) (体重kg)
- `bmi`: decimal(4,1) (BMI指数)
- `bust`: decimal(5,2) (胸围cm)
- `waist`: decimal(5,1) (腰围cm)
- `hip`: decimal(5,1) (臀围cm)
- `systolic_pressure`: int (收缩压)
- `diastolic_pressure`: int (舒张压)
- `create_time`: datetime (创建时间)
- `update_time`: datetime (更新时间)

## 主要外键关系

- Customer_Phone表中的`Customer_ID`关联Customer表的`ID`
- Orders表中的`Customer_ID`关联Customer表的`ID`
- Order_Exam表中的`OrderID`关联Orders表的`ID`
- Order_Exam表中的`ExamID`关联Exam表的`ID`
- Exam_Details表中的`Exam_Main_ID`关联Exam表的`ID`
- Order_Review表中的`OrderID`关联Orders表的`ID`
- Order_Review表中的`ReviewID`关联Review表的`ID`
- Order_Summary表中的`OrderID`关联Orders表的`ID`
- Order_Summary表中的`SummaryID`关联Summary表的`ID`
- Physical_Exam_Record表中的`Customer_ID`关联Customer表的`ID`
- Physical_Exam_Record表中的`Order_ID`关联Orders表的`ID`

## 业务流程关系

1. 每个客户(Customer)可以有多个关联的电话号码(Customer_Phone)
2. 客户可以有多个订单(Orders)
3. 每个订单可以关联多个检查项目(Exam)，通过Order_Exam表进行多对多关联
4. 每个检查项目可以有多个检查详情(Exam_Details)
5. 每个订单可以关联多个电子报告(Review)，通过Order_Review表进行多对多关联
6. 每个订单可以关联多个总检小结(Summary)，通过Order_Summary表进行多对多关联
7. 每个客户可以有多个体检记录(Physical_Exam_Record)，每个体检记录关联到一个订单 