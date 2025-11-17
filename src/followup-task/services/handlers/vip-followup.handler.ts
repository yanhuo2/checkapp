import { Injectable } from "@nestjs/common";
import { BaseFollowupHandler } from "./base-followup-handler";
import { FollowupHandlerContext } from "../../types/followup-task-generator.types";

/**
 * VIP检后随访任务Handler
 * 优先级: 4
 * 生成条件:
 * - 订单标记为VIP (isVip = 1)
 * - 或订单实际消费金额 >= 2500元
 */
@Injectable()
export class VipFollowupHandler extends BaseFollowupHandler {
  readonly name = "VIP检后随访任务Handler";
  readonly sort = 4;

  // VIP金额阈值
  private readonly VIP_AMOUNT_THRESHOLD = 2500;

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

    // 条件1: 订单标记为VIP
    if (context.order.isVip === 1) {
      return true;
    }

    // 条件2: 订单实际消费金额 >= 2500元
    if (context.order.charge >= this.VIP_AMOUNT_THRESHOLD) {
      return true;
    }

    return false;
  }

  /**
   * 处理任务生成
   */
  protected async doProcess(context: FollowupHandlerContext): Promise<void> {
    const reason =
      context.order.isVip === 1
        ? "VIP客户"
        : `消费金额${context.order.charge}元`;

    this.logger.log(
      `订单${context.order.ID}满足VIP条件(${reason})，生成VIP检后随访任务`
    );

    const notes = `VIP客户随访 (${reason})`;

    // 标记为已处理，使用VIP随访任务类型
    this.markAsHandled(
      context,
      "after_check_vip", // 任务类型编码
      "high", // 高优先级
      notes
    );
  }
}
