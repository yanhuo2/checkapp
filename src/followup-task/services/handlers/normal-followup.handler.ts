import { Injectable } from "@nestjs/common";
import { BaseFollowupHandler } from "./base-followup-handler";
import { FollowupHandlerContext } from "../../types/followup-task-generator.types";

/**
 * 普通检后随访任务Handler
 * 优先级: 6 (最低，兜底)
 * 生成条件:
 * - 订单实际消费金额 >= 500元
 */
@Injectable()
export class NormalFollowupHandler extends BaseFollowupHandler {
  readonly name = "普通检后随访任务Handler";
  readonly sort = 6;

  // 普通随访金额阈值
  private readonly NORMAL_AMOUNT_THRESHOLD = 500;

  /**
   * 判断是否满足处理条件
   */
  async canHandle(context: FollowupHandlerContext): Promise<boolean> {
    // 如果是中心医院，需要剔除职业体检和入职体检的数据
    if (context.hospitalConfig?.configValue === "黄冈市中心医院") {
      // 剔除职业体检或入职体检
      if (
        context.order.bizType === "职业体检" ||
        context.order.subBizType === "入职体检"
      ) {
        return false;
      }
    }

    // 订单实际消费金额 >= 500元
    return context.order.charge >= this.NORMAL_AMOUNT_THRESHOLD;
  }

  /**
   * 处理任务生成
   */
  protected async doProcess(context: FollowupHandlerContext): Promise<void> {
    this.logger.log(
      `订单${context.order.ID}满足普通随访条件(消费${context.order.charge}元)，生成普通检后随访任务`
    );

    const notes = `普通检后随访 (消费${context.order.charge}元)`;

    // 标记为已处理，使用普通随访任务类型
    this.markAsHandled(
      context,
      "after_check_normal", // 任务类型编码
      "normal", // 普通优先级
      notes
    );
  }
}
