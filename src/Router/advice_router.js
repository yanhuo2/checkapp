import express from 'express';
import Advice from '../Class_Advice.js';
import AdviceModule from '../Class_Advice_Module.js';

const router = express.Router();

// Create a new advice
router.post('/', (req, res) => {
  console.log('Received advice data:', req.body); // 添加日志记录
  const { OrderID, Advice_Module_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID } = req.body;
  console.log(OrderID);
  console.log(Advice_Module_ID);
  console.log(Prompt_ID);
  console.log(Advice_Text);
  console.log(Assign_User_ID);
  console.log(Advice_User_ID);

  AdviceModule.readAdviceTypes(Advice_Module_ID, (err, adviceTypeIds) => {
    if (err) {
      console.error('Error reading advice types:', err.message);
      return res.status(500).json({ error: err.message });
    }

    const advicePromises = adviceTypeIds.map(Advice_Type_ID => {
      const newAdvice = new Advice(null, OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID);
      return new Promise((resolve, reject) => {
        newAdvice.save((saveErr, insertedAdvice) => {
          if (saveErr) {
            console.error('Error saving advice:', saveErr.message);
            reject(saveErr);
          } else {
            resolve(insertedAdvice);
          }
        });
      });
    });

    Promise.all(advicePromises)
      .then(insertedAdvices => {
        res.status(201).json(insertedAdvices);
      })
      .catch(saveErr => {
        res.status(500).json({ error: saveErr.message });
      });
  });
});

// Get all advices
router.get('/', (req, res) => {
  Advice.readAll((err, advices) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(advices);
  });
});

// Get a single advice by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  Advice.read(id, (err, advice) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!advice) {
      return res.status(404).json({ error: 'Advice not found' });
    }
    res.json(advice);
  });
});

// Get a single advice by OrderID
router.get('/byOrderID/:orderID', (req, res) => {
  const { orderID } = req.params;
  Advice.getByOrderID(orderID, (err, advices) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (advices.length === 0) {
      return res.status(404).json({ error: 'Advice not found' });
    }
    console.log(advices)
    res.json(advices);
  });
});

// Update an advice by ID
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID } = req.body;
  Advice.update(id, OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID, (err, updatedAdvice) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(updatedAdvice);
  });
});

// Delete an advice by ID
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  Advice.delete(id, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Advice deleted' });
  });
});

// Update specific advice by OrderID
router.put('/UpdatebyOrderID/:orderID', (req, res) => {
  console.log("Index Put by OrderID")
  const { orderID } = req.params;
  const adviceUpdates = req.body;
  console.log("需要更新的 OrderID：", orderID)
  console.log("需要更新的数据：", adviceUpdates)
  const updatePromises = adviceUpdates.map(update => {
    const { adviceId, adviceText } = update;
    return new Promise((resolve, reject) => {
      Advice.updateByOrderIDAndAdviceTypeID(orderID, adviceId, adviceText, (err, updatedAdvice) => {
        if (err) {
          reject(err);
        } else {
          resolve(updatedAdvice);
        }
      });
    });
  });

  Promise.all(updatePromises)
    .then(updatedAdvices => {
      res.json(updatedAdvices);
    })
    .catch(err => {
      res.status(500).json({ error: err.message });
    });
});

export default router;
