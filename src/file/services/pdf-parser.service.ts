import { Injectable } from "@nestjs/common";
import PDFParser from "pdf2json";

/**
 * PDF解析结果接口
 */
export interface PdfParseResult {
  customerName?: string;
  orderCode?: string;
}

/**
 * PDF解析服务
 * 从PDF中提取姓名和订单号
 */
@Injectable()
export class PdfParserService {
  // 订单号正则表达式（12位数字，格式如：202512230022）
  private readonly orderCodePattern = /\b(\d{12})\b/;

  // 姓名关键词
  private readonly nameKeywords = [
    "姓名",
    "姓 名",
    "患者",
    "体检人",
    "被检者",
    "检查人",
    "受检者",
    "病人",
    "客户",
    "会员",
  ];

  // 常见姓氏
  private readonly commonSurnames = new Set([
    "王",
    "李",
    "张",
    "刘",
    "陈",
    "杨",
    "黄",
    "赵",
    "周",
    "吴",
    "徐",
    "孙",
    "朱",
    "马",
    "胡",
    "郭",
    "林",
    "何",
    "高",
    "梁",
    "郑",
    "罗",
    "宋",
    "谢",
    "唐",
    "韩",
    "曹",
    "许",
    "邓",
    "萧",
    "冯",
    "曾",
    "程",
    "蔡",
    "彭",
    "潘",
    "袁",
    "于",
    "董",
    "余",
    "苏",
    "叶",
    "吕",
    "魏",
    "蒋",
    "田",
    "杜",
    "丁",
    "沈",
    "姜",
    "范",
    "江",
    "傅",
    "钟",
    "卢",
    "汪",
    "戴",
    "崔",
    "任",
    "陆",
    "廖",
    "姚",
    "方",
    "金",
    "邱",
    "夏",
    "谭",
    "韦",
    "贾",
    "邹",
    "石",
    "熊",
    "孟",
    "秦",
    "阎",
    "薛",
    "侯",
    "雷",
    "白",
    "龙",
    "段",
    "郝",
    "孔",
    "邵",
    "史",
    "毛",
    "常",
    "万",
    "顾",
    "赖",
    "武",
    "康",
    "贺",
    "严",
    "尹",
    "钱",
    "施",
    "牛",
    "洪",
    "龚",
    "华",
    "柯",
    "肖",
    "葛",
    "温",
    "盛",
    "左",
    "辛",
    "管",
    "祝",
    "包",
    "宁",
    "关",
    "查",
    "向",
    "柳",
    "甘",
    "景",
    "鲁",
    "童",
    "欧",
    "卓",
    "花",
    "房",
    "云",
    "米",
    "伍",
    "成",
    "阮",
    "费",
    "蓝",
    "路",
    "游",
    "辜",
    "吉",
    "饶",
    "刁",
    "占",
    "涂",
    "卜",
    "池",
    "滕",
    "印",
    "单",
    "鄂",
    "桂",
    "闵",
    "欧阳",
    "司马",
    "上官",
    "诸葛",
    "司徒",
    "端木",
    "皇甫",
    "尉迟",
    "公孙",
    "慕容",
    "宇文",
  ]);

  /**
   * 从PDF buffer中提取文本
   */
  private async extractTextFromPdf(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
      const pdfParser = new PDFParser();

      pdfParser.on("pdfParser_dataError", (errData: any) => {
        console.error("PDF解析错误:", errData.parserError);
        resolve("");
      });

      pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
        try {
          // 从pdf2json的数据结构中提取文本
          let text = "";
          if (pdfData.Pages && Array.isArray(pdfData.Pages)) {
            for (const page of pdfData.Pages) {
              if (page.Texts && Array.isArray(page.Texts)) {
                // 先按Y坐标（行）排序，再按X坐标（列）排序
                const sortedTexts = [...page.Texts].sort((a, b) => {
                  const yDiff = a.y - b.y;
                  if (Math.abs(yDiff) > 0.1) {
                    return yDiff;
                  }
                  return a.x - b.x;
                });

                let lastY = -1;
                for (const textItem of sortedTexts) {
                  // 使用Y坐标判断是否换行（阈值调整为0.1）
                  if (lastY !== -1 && Math.abs(textItem.y - lastY) > 0.1) {
                    text += "\n";
                  }
                  lastY = textItem.y;

                  if (textItem.R && Array.isArray(textItem.R)) {
                    for (const run of textItem.R) {
                      if (run.T) {
                        // 解码URI编码的文本
                        try {
                          const decodedText = decodeURIComponent(run.T);
                          text += decodedText;
                        } catch (e) {
                          text += run.T;
                        }
                      }
                    }
                    // 在文本项之间添加空格
                    text += "";
                  }
                }
              }
              text += "\n";
            }
          }

          // 清理和规范化文本
          text = this.normalizeText(text);

          resolve(text);
        } catch (error) {
          console.error("提取文本时出错:", error);
          resolve("");
        }
      });

      // 解析buffer
      pdfParser.parseBuffer(buffer);
    });
  }

  /**
   * 规范化文本：清理多余空格，保持必要的换行
   */
  private normalizeText(text: string): string {
    // 1. 将多个连续空格替换为单个空格
    text = text.replace(/ +/g, " ");

    // 2. 清理每行开头和结尾的空格
    text = text
      .split("\n")
      .map((line) => line.trim())
      .join("\n");

    // 3. 移除多余的空行（保留单个换行）
    text = text.replace(/\n{3,}/g, "\n\n");

    return text;
  }

  /**
   * 提取订单号（在联系电话下面的12位数字）
   */
  private extractOrderCode(text: string): string | undefined {
    // 先找到联系电话的位置
    const phonePattern = /联系电话\s*[:：]?\s*(\d{11})/;
    const phoneMatch = phonePattern.exec(text);

    if (phoneMatch) {
      // 获取联系电话后面的文本
      const phoneEndPos = phoneMatch.index + phoneMatch[0].length;
      const textAfterPhone = text.substring(phoneEndPos, phoneEndPos + 200);

      // 在联系电话后面查找12位数字
      const orderMatch = this.orderCodePattern.exec(textAfterPhone);
      if (orderMatch) {
        return orderMatch[1];
      }
    }

    // 如果上面的方法没找到，尝试直接查找12位数字（以202开头的）
    const allMatches = text.match(this.orderCodePattern);
    if (allMatches) {
      for (const match of allMatches) {
        if (match.startsWith("202")) {
          // 订单号通常以年份开头
          return match;
        }
      }
    }

    return undefined;
  }

  /**
   * 提取姓名
   */
  private extractName(text: string): string | undefined {
    // 方法1: 基于关键词提取（处理"姓 名"这种带空格的情况）
    // 允许姓名字符之间有空格，例如："姓名 郭 建 保" 或 "姓名 郭建保"
    for (const keyword of this.nameKeywords) {
      // 创建转义后的关键词（处理"姓 名"中的空格）
      const escapedKeyword = keyword.replace(/\s/g, "\\s*");
      // 匹配2-8个中文字符，只允许字符之间有空格（不允许换行）
      // 使用 [ ]* 而不是 \s* 以避免匹配换行符
      const pattern = new RegExp(
        `${escapedKeyword}[ \t]*[:：]?[ \t]*([\\u4e00-\\u9fff](?:[ \t]*[\\u4e00-\\u9fff]){1,7})(?=[ \t]*[\n$]|[ \t]*性别|[ \t]*男|[ \t]*女)`
      );
      const match = pattern.exec(text);

      if (match) {
        // 移除姓名中的所有空格
        const name = match[1].replace(/[ \t]+/g, "");
        if (this.isValidName(name)) {
          return name;
        }
      }
    }

    // 方法2: 特殊处理"姓 名 X X"格式（每个字之间都有空格）
    const spacePattern =
      /姓\s+名\s+([\u4e00-\u9fff])(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?:\s+([\u4e00-\u9fff]))?(?=\s|$|\n)/;
    const spaceMatch = spacePattern.exec(text);
    if (spaceMatch) {
      const nameChars = spaceMatch.slice(1).filter((g) => g);
      let name = nameChars.slice(0, 8).join("");

      // 移除常见的称谓后缀
      const suffixes = ["先生", "女士", "小姐", "医生", "护士", "性别"];
      for (const suffix of suffixes) {
        if (name.endsWith(suffix)) {
          name = name.substring(0, name.length - suffix.length);
        }
      }

      // 再次检查，确保不包含"性"、"别"等非姓名字符
      if (
        name.includes("性") ||
        name.includes("别") ||
        name.includes("男") ||
        name.includes("女")
      ) {
        name = nameChars[0] + (nameChars.length > 1 ? nameChars[1] : "");
      }

      if (
        name.length >= 2 &&
        (this.isValidName(name) || this.isValidNameLoose(name))
      ) {
        return name;
      }
    }

    // 方法3: 特殊处理"姓 名"格式（字之间有空格）
    const simpleSpacePattern = /姓\s+名\s+([^\s\n]{2,8})/;
    const simpleMatch = simpleSpacePattern.exec(text);
    if (simpleMatch) {
      const name = simpleMatch[1];
      if (this.isValidName(name)) {
        return name;
      }
    }

    // 方法4: 尝试更宽松的匹配（不验证姓氏）
    // 允许姓名字符之间有空格，但不允许跨行
    for (const keyword of this.nameKeywords) {
      const escapedKeyword = keyword.replace(/\s/g, "\\s*");
      // 使用 [ ]* 而不是 \s* 以避免匹配换行符
      // 支持2-8个中文字符（覆盖少数民族姓名、复姓等情况）
      const pattern = new RegExp(
        `${escapedKeyword}[ \t]*[:：]?[ \t]*([\\u4e00-\\u9fff](?:[ \t]*[\\u4e00-\\u9fff]){1,7})(?=[ \t]*[\n$]|[ \t]*性别|[ \t]*男|[ \t]*女)`
      );
      const match = pattern.exec(text);

      if (match) {
        // 移除姓名中的所有空格和制表符
        const name = match[1].replace(/[ \t]+/g, "");
        if (this.isValidNameLoose(name)) {
          return name;
        }
      }
    }

    return undefined;
  }

  /**
   * 验证是否为有效的中文姓名（严格模式）
   */
  private isValidName(name: string): boolean {
    if (!name || name.length < 2 || name.length > 8) {
      return false;
    }

    // 检查是否都是中文字符
    if (!/^[\u4e00-\u9fff]+$/.test(name)) {
      return false;
    }

    // 检查第一个字符是否为常见姓氏（支持复姓）
    let isValidSurname = false;

    // 先检查复姓
    if (name.length >= 3) {
      const twoCharSurname = name.substring(0, 2);
      if (this.commonSurnames.has(twoCharSurname)) {
        isValidSurname = true;
      }
    }

    // 再检查单姓
    if (!isValidSurname && this.commonSurnames.has(name[0])) {
      isValidSurname = true;
    }

    if (!isValidSurname) {
      return false;
    }

    // 排除一些常见的非人名词汇
    const excludeWords = new Set([
      "医院",
      "科室",
      "检查",
      "报告",
      "正常",
      "异常",
      "建议",
      "单位",
    ]);
    if (excludeWords.has(name)) {
      return false;
    }

    return true;
  }

  /**
   * 验证是否为有效的中文姓名（宽松模式，不验证姓氏）
   */
  private isValidNameLoose(name: string): boolean {
    if (!name || name.length < 2 || name.length > 8) {
      return false;
    }

    // 检查是否都是中文字符
    if (!/^[\u4e00-\u9fff]+$/.test(name)) {
      return false;
    }

    // 排除一些常见的非人名词汇
    const excludeWords = new Set([
      "医院",
      "科室",
      "检查",
      "报告",
      "正常",
      "异常",
      "建议",
      "单位",
      "体检",
      "健康",
      "中心",
      "门诊",
      "住院",
      "病房",
      "诊断",
      "治疗",
      "医生",
      "护士",
      "主任",
      "科长",
      "部门",
      "日期",
      "时间",
      "编号",
      "男性",
      "女性",
      "年龄",
      "性别",
      "身高",
      "体重",
      "血压",
      "心率",
    ]);
    if (excludeWords.has(name)) {
      return false;
    }

    return true;
  }

  /**
   * 从PDF文件中提取信息
   * @param buffer PDF文件的Buffer
   * @returns 包含姓名和订单号的对象
   */
  async extractInfo(buffer: Buffer): Promise<PdfParseResult> {
    const text = await this.extractTextFromPdf(buffer);

    if (!text) {
      console.log("[提取失败] 无法从PDF中提取文本");
      return {};
    }

    const customerName = this.extractName(text);
    const orderCode = this.extractOrderCode(text);

    // 输出提取结果
    if (customerName) {
      console.log(`  [OK] 姓名: ${customerName}`);
    } else {
      console.log("  [X] 未找到姓名");
      // 调试：显示所有关键词匹配情况
      console.log("  [调试] 尝试匹配的关键词:");
      for (const keyword of this.nameKeywords) {
        const escapedKeyword = keyword.replace(/\s/g, "\\s*");
        const pattern = new RegExp(
          `${escapedKeyword}\\s*[:：]?\\s*([^\\s\\n]{2,10})`
        );
        const match = pattern.exec(text);
        if (match) {
          console.log(`    - "${keyword}" 匹配到: "${match[1]}"`);
        }
      }
    }

    if (orderCode) {
      console.log(`  [OK] 订单号: ${orderCode}`);
    } else {
      console.log("  [X] 未找到订单号");
      // 调试：显示所有12位数字
      const allNumbers = text.match(/\d{12}/g);
      if (allNumbers && allNumbers.length > 0) {
        console.log(`  [调试] 找到的12位数字: ${allNumbers.join(", ")}`);
      }
    }

    return {
      customerName,
      orderCode,
    };
  }
}
