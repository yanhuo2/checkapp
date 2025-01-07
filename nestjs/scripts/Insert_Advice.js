import sqlite3 from 'sqlite3';
import axios from 'axios';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });
const db = new sqlite3.Database('my_app.sqlite');


async function Query(Prompt_System, Prompt_User) {
  const configuration = new OpenAI({
    apiKey: process.env.DASHSCOPE_API_KEY, // 如果您没有配置环境变量，请在此处用您的API Key进行替换
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",  // 填写DashScope服务的base_url
  });
  const openai = new OpenAI(configuration);

  console.log(Prompt_System)
  console.log(Prompt_User)
  try {
    const response = await openai.chat.completions.create({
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
      Token_Total: response.usage.total_tokens
    };
  } catch (error) {
    console.error("Error during API call:", error);
    return { error: error.toString() };
  }
}

async function fetchAdvicePrompts() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM advice_prompt', [], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

async function fetchOrderDetails(orderId) {
  try {
    const response = await axios.get(`http://localhost:3000/api/orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching order details:', error.message);
    return null;
  }
}

async function main() {
  try {
    const advicePrompts = await fetchAdvicePrompts();
    // console.log('Advice Prompts:', advicePrompts);

    for (const prompt of advicePrompts) {
      const orderDetails = await fetchOrderDetails(prompt.OrderID);
      if (orderDetails) {
        console.log(prompt)
        console.log("===============");
        console.log(orderDetails);
        // console.log(`AdviceID :`, prompt.AdviceID);
        // console.log(`Prompt :`, prompt.prompt_text);
        // console.log(`Data :`, orderDetails[0].diagnosisNames);
        const queryResult = await Query(prompt.prompt_text, orderDetails[0].diagnosisNames);
        // console.log("Query Result:", queryResult.Result);
        try {
          const updateResponse = await axios.put(
            `http://localhost:3000/api/advice/${prompt.AdviceID}`,
            { adviceText: queryResult.Result , aiCreated: 1}
          );
          console.log("Advice updated successfully:", updateResponse.data);
        } catch (error) {
          console.error("Error updating Advice:", error.response?.data || error.message);
        }
      } else {
        console.log(`No order found with the given OrderID ${prompt.OrderID}.`);
      }
      break;
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    db.close()
  }
}

main();
