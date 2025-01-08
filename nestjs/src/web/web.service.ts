import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import * as dotenv from 'dotenv';

dotenv.config({ path: './.env' });

@Injectable()
export class WebService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.DASHSCOPE_API_KEY,
      baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    });
  }

  async AI_query(Prompt_System: string, Prompt_User: string, AdviceTypeID: string) {
    console.log(`AdviceTypeID: ${AdviceTypeID}`);
    console.log(Prompt_System);
    console.log(Prompt_User);
    
    try {
      const response = await this.openai.chat.completions.create({
        model: "qwen-plus",
        temperature: 0.1,
        messages: [
          { role: 'system', content: Prompt_System },
          { role: 'user', content: Prompt_User }
        ]
      });

      console.log("Response:", response);
      return {
        Result: response.choices[0].message.content,
        Token_Input: response.usage.prompt_tokens,
        Token_Output: response.usage.completion_tokens,
        Token_Total: response.usage.total_tokens,
        AdviceTypeID: AdviceTypeID // 添加到返回结果中
      };
    } catch (error) {
      console.error("Error during API call:", error);
      return { error: error.toString() };
    }
  }
}