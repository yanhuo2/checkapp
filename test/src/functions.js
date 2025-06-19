const { Configuration, OpenAIApi } = require('openai');
const dotenv = require('dotenv');

dotenv.config();

async function Query(Prompt_System, Prompt_User) {
    let configuration;
    let openai;

    configuration = new Configuration({
        apiKey: process.env.DASHSCOPE_API_KEY, // 如果您没有配置环境变量，请在此处用您的API Key进行替换
        basePath: "https://dashscope.aliyuncs.com/compatible-mode/v1",  // 填写DashScope服务的base_url
    });
    openai = new OpenAIApi(configuration);

    try {
        const response = await openai.createChatCompletion({
            model: Model,
            temperature: 0.1,
            max_tokens: 6000,
            messages: [
                { role: 'system', content: Prompt_System },
                { role: 'user', content: Prompt_User }
            ]
        });

        return {
            Result: response.data.choices[0].message.content,
            Token_Input: response.data.usage.prompt_tokens,
            Token_Output: response.data.usage.completion_tokens,
            Token_Total: response.data.usage.total_tokens
        };
    } catch (error) {
        console.error("Error during API call:", error);
        return { error: error.toString() };
    }
}

module.exports = Query;
