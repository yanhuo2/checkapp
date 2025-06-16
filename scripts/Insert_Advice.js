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

async function fetchAdvice_w_UserPrompt() {
  // 这里面查询出来的，是 没有经过 AI 处理的 Advice，并且对应医生的 Advice_Module_ID， Advice_Type_ID 有提示词可以使用。
  return new Promise((resolve, reject) => {
    db.all(`SELECT
    a.ID AS advice_id,
    a.OrderID,
    a.Advice_Module_ID,
    a.Advice_Type_ID,
    a.Prompt_ID,
    a.Advice_Text,
    a.Assign_User_ID,
    a.Advice_User_ID,
    a.datetime,
    a.Enable,
    a.AI_Created,
    p.ID AS prompt_id,
    p.UserID AS prompt_user_id,
    p.Advice_Module_ID AS prompt_module_id,
    p.Advice_Type_ID AS prompt_type_id,
    p.Prompt,
    p.isActive
FROM
    Advice a
LEFT JOIN
    Prompt p
ON
    a.Prompt_ID = p.ID
    OR (
        a.Advice_Module_ID = p.Advice_Module_ID
        AND a.Advice_Type_ID = p.Advice_Type_ID
        AND a.Advice_User_ID = p.UserID
    )
WHERE
    a.AI_Created = 0
    AND (p.Prompt IS NOT NULL OR p.ID IS NULL)
    AND (LENGTH(p.Prompt) > 10 OR p.ID IS NULL)`, [], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}



async function fetchAdvice_w_No_UserPrompt() {
  // 这里面查询出来的，是 没有经过 AI 处理的 Advice，并且对应医生的 Advice_Module_ID， Advice_Type_ID 有提示词可以使用。
  return new Promise((resolve, reject) => {
    db.all(`SELECT 
    a.ID AS advice_id,
    a.OrderID,
    a.Advice_Module_ID,
    a.Advice_Type_ID,
    a.Prompt_ID,
    a.Advice_Text,
    a.Assign_User_ID,
    a.Advice_User_ID,
    a.datetime,
    a.Enable,
    a.AI_Created,
    COALESCE(p.ID, default_p.ID) AS prompt_id,
    COALESCE(p.UserID, default_p.UserID) AS prompt_user_id,
    COALESCE(p.Advice_Module_ID, default_p.Advice_Module_ID) AS prompt_module_id,
    COALESCE(p.Advice_Type_ID, default_p.Advice_Type_ID) AS prompt_type_id,
    COALESCE(
        CASE 
            WHEN LENGTH(p.Prompt) >= 10 THEN p.Prompt
            ELSE default_p.Prompt
        END,
        default_p.Prompt
    ) AS Prompt,
    COALESCE(p.isActive, default_p.isActive) AS isActive
FROM 
    Advice a
LEFT JOIN 
    Prompt p 
ON 
    a.Prompt_ID = p.ID 
    OR (
        a.Advice_Module_ID = p.Advice_Module_ID 
        AND a.Advice_Type_ID = p.Advice_Type_ID
        AND a.Advice_User_ID = p.UserID
    )
LEFT JOIN
    Prompt default_p
ON
    a.Advice_Module_ID = default_p.Advice_Module_ID 
    AND a.Advice_Type_ID = default_p.Advice_Type_ID
    AND default_p.UserID = 1
WHERE
    a.AI_Created = 0
    AND (
        p.Prompt IS NULL 
        OR LENGTH(p.Prompt) < 10
        OR p.ID IS NULL
    )`, [], (err, rows) => {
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
    const with_Prompts = await fetchAdvice_w_UserPrompt();
    // console.log('Advice with_Prompts:', with_Prompts);

    const with_No_Prompts = await fetchAdvice_w_No_UserPrompt();
    // console.log('Advice withNo_Prompts:', withNo_Prompts);
    const advicePrompts = with_Prompts.concat(with_No_Prompts);
    // console.log("Advice ", advicePrompts)

    for (const prompt of advicePrompts) {
      const orderDetails = await fetchOrderDetails(prompt.OrderID);
      // break;
      if (orderDetails) {
        console.log("===============");
        console.log(prompt)
        console.log(orderDetails);
        // console.log(`AdviceID :`, prompt.AdviceID);
        // console.log(`Prompt :`, prompt.prompt_text);
        // console.log(`Data :`, orderDetails[0].diagnosisNames);
        const queryResult = await Query(prompt.Prompt, orderDetails[0].diagnosisNames);
        // console.log("Query Result:", queryResult.Result);
        try {
          const updateResponse = await axios.put(
            `http://localhost:3000/api/advice/${prompt.advice_id}`,
            { adviceText: queryResult.Result , aiCreated: 1}
          );
          console.log("Advice updated successfully:", updateResponse.data);
        } catch (error) {
          console.error("Error updating Advice:", error.response?.data || error.message);
        }
      } else {
        console.log(`No order found with the given OrderID ${prompt.OrderID}.`);
      }
      // break;
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    db.close()
  }
}

main();
