import sqlite3 from 'sqlite3';
import axios from 'axios';

const db = new sqlite3.Database('my_app.sqlite');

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
        console.log("===============")
        // console.log(orderDetails);
        console.log(`AdviceID :`, prompt.AdviceID);
        console.log(`Prompt :`, prompt.prompt_text);
        console.log(`Data :`, orderDetails.diagnosisNames);

      } else {
        console.log(`No order found with the given OrderID ${prompt.OrderID}.`);
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    db.close();
  }
}

main();
