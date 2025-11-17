import { Injectable } from "@nestjs/common";
import { BaseFollowupHandler } from "./base-followup-handler";
import { FollowupHandlerContext } from "../../types/followup-task-generator.types";

/**
 * 重大阳性随访任务Handler
 * 优先级: 3
 * 生成条件:
 * - 必须存在小结报告
 * - 小结报告标记为重大阳性(isCritical = 1)
 */
@Injectable()
export class SeriousAbnormalFollowupHandler extends BaseFollowupHandler {
  readonly name = "重大阳性随访任务Handler";
  readonly sort = 3;

  /**
   * 判断是否满足处理条件
   */
  async canHandle(context: FollowupHandlerContext): Promise<boolean> {
    // 必须存在小结报告
    if (!context.summaries || context.summaries.length === 0) {
      return false;
    }

    // 判断是否存在重大阳性小结
    const hasCritical = context.summaries.some(
      (summary) => summary.isCritical === 1
    );

    // 如果没有重大阳性，直接返回false
    if (!hasCritical) {
      return false;
    }

    // 如果是中心医院，需要剔除职业体检和入职体检的数据
    if (context.hospitalConfig?.configValue === "黄冈市中心医院") {
      // 剔除职业体检或入职体检
      if (
        context.order.bizType === "职业体检" ||
        context.order.subSizType === "入职体检"
      ) {
        return false;
      }
    }

    return true;
  }

  /**
   * 处理任务生成
   */
  protected async doProcess(context: FollowupHandlerContext): Promise<void> {
    // 构建备注信息
    const criticalSummaries = context.summaries.filter(
      (s) => s.isCritical === 1
    );
    const diagnosisNames = criticalSummaries
      .map((s) => s.diagnosisName)
      .join("、");

    const notes = `重大阳性发现: ${diagnosisNames}`;

    this.logger.log(
      `订单${context.order.ID}存在重大阳性发现，生成重大阳性随访任务`
    );

    // 标记为已处理，使用重大阳性随访任务类型
    this.markAsHandled(
      context,
      "after_check_critical", // 任务类型编码
      "high", // 高优先级
      notes
    );
  }
}
