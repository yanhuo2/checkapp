import express from "express";
import axios from "axios";

const router = express.Router();

// 固定的 appId 和 secret
const appId = "wxb4cb5e415a5c2957";
const secret = "b835be0c2da517cb345e23ef48c3bfad";

// 获取 session_key 和 openid
router.post("/wechat/session", async (req, res) => {
  const { code } = req.body;

  try {
    const sessionRes = await axios.get(
      `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${secret}&js_code=${code}&grant_type=authorization_code`
    );

    // 返回获取到的数据
    res.status(200).json(sessionRes.data);
  } catch (err) {
    console.error("Error getting session:", err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;
