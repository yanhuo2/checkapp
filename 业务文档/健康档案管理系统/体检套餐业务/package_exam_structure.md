# 体检订单-套餐-项目表结构业务建议（修正版）

## 一、核心表结构

### 1. Orders（订单表）
- `ID` int 主键
- `OrderID` varchar(50) 外部订单唯一ID
- `Customer_ID` int 客户ID
- `package_id` int 体检套餐ID（外键，关联Package.ID）
- 其它字段...

### 2. Package（体检套餐表）
- `ID` int 主键
- `Package_Name` varchar(255) 套餐名称
- `Description` text 套餐描述
- 其它字段...

### 3. Package_Exam（套餐-项目关联表）【关键表，体现套餐和exam的关系】
- `ID` int 主键
- `package_id` int 体检套餐ID（外键，关联Package.ID）
- `exam_id` int 体检项目ID（外键，关联Exam.ID）

### 4. Exam（体检项目表）
- `ID` int 主键
- `Exam_ID` varchar(255) 项目编码
- `Exam_Name` varchar(255) 项目名称
- 其它字段...

### 5. Exam_Details（体检项目明细表）
- `ID` int 主键
- `Exam_Main_ID` int 体检项目ID（Exam.ID）
- 其它字段...

---

## 二、业务关系说明

- **一个订单（Orders）只对应一个套餐（package_id）**
- **一个套餐（Package）下有多个Exam**，通过`Package_Exam`表实现一对多（多对多也支持，灵活）
- **一个Exam可以属于多个套餐**（比如"血常规"既在A套餐也在B套餐）
- **一个Exam有多个Exam_Details**

---

## 三、ER关系图（简化）

```
Orders --(package_id)--> Package
                          |
                          v
                Package_Exam（多条）
                          |
                          v
                        Exam
                          |
                          v
                    Exam_Details
```

- **Package_Exam**表是套餐和Exam的桥梁，体现"一个套餐下有多个Exam"。

---

## 四、举例说明

- 订单A（Orders.ID=1, package_id=10）——> 套餐A（Package.ID=10）
- 套餐A下有3个Exam（Package_Exam: package_id=10, exam_id=101/102/103）
- Exam 101、102、103分别有自己的Exam_Details

---

## 五、结论

- 只需在订单表加`package_id`，并用`Package_Exam`表维护套餐和Exam的关系，结构最清晰、最灵活。
- 这样套餐和项目的复用、维护、统计都很方便。

---

如需进一步细化字段或接口设计，可在此基础上补充。 