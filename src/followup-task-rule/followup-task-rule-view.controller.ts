import { Controller, Get, Render, Param, Req } from "@nestjs/common";
import { Request } from "express";
import { FollowupTaskDictService } from "../followup-task-dict/followup-task-dict.service";

/**
 * 随访任务规则视图控制器
 * 处理前端页面路由
 */
@Controller("followup-task-rules")
export class FollowupTaskRuleViewController {
  constructor(private readonly taskDictService: FollowupTaskDictService) {}

  /**
   * 规则列表页面
   */
  @Get()
  @Render("followup-task-rules")
  listView(@Req() req: Request) {
    return {
      title: "规则管理",
      session: req.session,
    };
  }

  /**
   * 创建规则页面
   */
  @Get("create")
  @Render("followup-task-rule-form")
  async createView(@Req() req: Request) {
    const taskDicts = await this.taskDictService.findAll();
    return {
      title: "创建规则",
      mode: "create",
      ruleId: null,
      session: req.session,
      taskDicts: taskDicts,
    };
  }

  /**
   * 编辑规则页面
   */
  @Get("edit/:id")
  @Render("followup-task-rule-form")
  async editView(@Param("id") id: string, @Req() req: Request) {
    const taskDicts = await this.taskDictService.findAll();
    return {
      title: "编辑规则",
      mode: "edit",
      ruleId: id,
      session: req.session,
      taskDicts: taskDicts,
    };
  }
}
