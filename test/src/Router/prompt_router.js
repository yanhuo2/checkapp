import express from 'express';
import Prompt from '../Class_Prompt.js';

const router = express.Router();

// 获取所有 prompt
router.get('/', (req, res) => {
  Prompt.readAll((err, prompts) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.json(prompts);
  });
});

// 根据 UserID 和 adviceModuleId 获取 prompt
router.get('/user/:userId', (req, res) => {
  const userId = req.params.userId;
  const adviceModuleId = req.query.adviceModuleId;

  if (!adviceModuleId) {
    return res.status(400).send('adviceModuleId query parameter is required');
  }

  Prompt.readByUserIdAndAdviceModuleId(userId, adviceModuleId, (err, prompt) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    if (!prompt) {
      return res.status(404).send('Prompt not found');
    }
    res.json(prompt);
  });
});

// 根据 ID 获取单个 prompt
router.get('/:id', (req, res) => {
  const id = req.params.id;
  Prompt.read(id, (err, prompt) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    if (!prompt) {
      return res.status(404).send('Prompt not found');
    }
    res.json(prompt);
  });
});

// 创建新的 prompt
router.post('/', (req, res) => {
  const prompts = req.body;
  console.log(req.body);
  if (!prompts || !Array.isArray(prompts)) {
    return res.status(400).send('Invalid request body');
  }

  let insertCount = prompts.length;
  if (insertCount === 0) {
    return res.status(400).send('No prompts to insert');
  }

  prompts.forEach(currntPrompt => {
    const { userId, adviceModuleId, adviceTypeId, prompt } = currntPrompt;
    console.log('userId:', userId);
    console.log('adviceModuleId:', adviceModuleId);
    console.log('adviceTypeId:', adviceTypeId);
    console.log('promptText:', prompt);
    Prompt.create(userId, adviceModuleId, adviceTypeId, prompt, (err, newPrompt) => {
      if (err) {
        console.error('Error creating prompt:', err);
        return res.status(500).send(err.message);
      }
      insertCount--;
      if (insertCount === 0) {
        res.status(201).json({ message: 'Prompts created successfully' });
      }
    });
  });
});

// 更新 prompt
router.put('/', (req, res) => {
  const prompts = req.body;
  console.log(req.body);
  if (!prompts || !Array.isArray(prompts)) {
    return res.status(400).send('Invalid request body');
  }

  let updateCount = prompts.length;
  if (updateCount === 0) {
    return res.status(400).send('No prompts to update');
  }

  prompts.forEach(currntPrompt => {
    const { id, userId, adviceModuleId, adviceTypeId, prompt } = currntPrompt;
    console.log('id:', id);
    console.log('userId:', userId);
    console.log('adviceModuleId:', adviceModuleId);
    console.log('adviceTypeId:', adviceTypeId);
    console.log('promptText:', prompt);

    if (id) {
      Prompt.update(id, userId, adviceModuleId, adviceTypeId, prompt, (err, updatedPrompt) => {
        if (err) {
          console.error('Error updating prompt:', err);
          return res.status(500).send(err.message);
        }
        updateCount--;
        if (updateCount === 0) {
          res.status(200).json({ message: 'Prompts updated successfully' });
        }
      });
    } else {
      Prompt.create(userId, adviceModuleId, adviceTypeId, prompt, (err, newPrompt) => {
        if (err) {
          console.error('Error creating prompt:', err);
          return res.status(500).send(err.message);
        }
        updateCount--;
        if (updateCount === 0) {
          res.status(201).json(newPrompt);
        }
      });
    }
  });
});

// 删除 prompt
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  Prompt.delete(id, (err) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.status(204).send();
  });
});

export default router;
