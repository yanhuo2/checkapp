import { Injectable, Logger } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import * as path from "path";
import * as os from "os";
import * as Excel from "exceljs";

@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);

  /**
   * 生成Excel导入模板
   * @returns 临时文件路径
   */
  async generateTemplate(): Promise<string> {
    this.logger.log("生成Excel导入模板");

    const workbook = new Excel.Workbook();
    const worksheet = workbook.addWorksheet("客户数据");

    // 设置列宽
    worksheet.columns = [
      { header: "*姓名", key: "name", width: 15 },
      { header: "*电话", key: "phone", width: 15 },
      { header: "备注", key: "remark", width: 20 },
      { header: "性别", key: "gender", width: 10 },
      { header: "身份证号", key: "customer_id", width: 20 },
      { header: "出生日期", key: "birthday", width: 15 },
      { header: "订单号", key: "order_code", width: 20 },
      { header: "订单时间", key: "order_time", width: 20 },
      { header: "订单类型", key: "order_type", width: 15 },
      { header: "团检组ID", key: "check_group_id", width: 20 },
      { header: "团检组名称", key: "check_group_name", width: 20 },
      { header: "套餐ID", key: "pkg_id", width: 15 },
      { header: "套餐名称", key: "pkg_name", width: 20 },
      { header: "体检日期", key: "exam_date", width: 15 },
      { header: "身高(cm)", key: "height", width: 15 },
      { header: "体重(kg)", key: "weight", width: 15 },
      { header: "胸围(cm)", key: "bust", width: 15 },
      { header: "腰围(cm)", key: "waist", width: 15 },
      { header: "臀围(cm)", key: "hip", width: 15 },
      { header: "收缩压(mmHg)", key: "systolic_pressure", width: 15 },
      { header: "舒张压(mmHg)", key: "diastolic_pressure", width: 15 },
      { header: "诊断代码", key: "diagnosis_code", width: 15 },
      { header: "诊断名称", key: "diagnosis_name", width: 20 },
      { header: "总结建议", key: "summary_advise", width: 30 },
      { header: "咨询建议", key: "consult_advise", width: 30 },
    ];

    // 设置必填字段为红色
    const requiredColumns = ["A", "B"];
    requiredColumns.forEach((col) => {
      const cell = worksheet.getCell(`${col}1`);
      cell.font = { color: { argb: "FFFF0000" } };
    });

    // 添加示例数据行
    worksheet.addRow({
      customer_id: "110101199001011234",
      name: "张三",
      phone: "13800138000",
      gender: "男",
      birthday: new Date("1990-01-01"),
      order_code: "",
      order_time: "",
      order_type: "个检",
      check_group_id: "",
      check_group_name: "",
      pkg_id: "",
      pkg_name: "",
      exam_date: "",
      height: 175,
      weight: 70,
      bust: 100,
      waist: 80,
      hip: 90,
      systolic_pressure: 120,
      diastolic_pressure: 80,
      diagnosis_code: "A01",
      diagnosis_name: "高血压",
      summary_advise: "建议定期监测血压，保持健康生活方式",
      consult_advise: "建议低盐饮食，适量运动，避免熬夜",
      remark: "这是VIP用户",
    });

    // 保存到临时文件
    const tempFilePath = path.join(
      os.tmpdir(),
      `excel-template-${uuidv4()}.xlsx`
    );

    await workbook.xlsx.writeFile(tempFilePath);
    this.logger.log(`模板已生成: ${tempFilePath}`);

    return tempFilePath;
  }
}
