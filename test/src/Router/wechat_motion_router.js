import express from 'express';
import WXBizDataCrypt from '../utils/WXBizDataCrypt.js';

const router = express.Router();

// 固定的 appId
const appId = 'wxb4cb5e415a5c2957';

// 接收微信运动数据
router.post('/wechat/motion', (req, res) => {
  const { sessionKey, encryptedData, iv } = req.body;

  // 解密数据
  try {
    const pc = new WXBizDataCrypt(appId, sessionKey);
    const motionData = pc.decryptData(encryptedData, iv);

    // 返回解密后的数据
    res.status(200).json(motionData);
  } catch (err) {
    console.error('Error decrypting data:', err.message);
    res.status(500).json({error: err.message });
  }
});

export default router;
