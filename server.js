const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { fetchCustomerData } = require('./src/FetchCustomerData');

const app = express();
const port = 3000;

app.use(cors({
  origin: 'http://localhost:8080',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(bodyParser.json());

// API endpoint to get token
app.post('/api/get-token', async (req, res) => {
  try {
    const auth = require('./src/Auth');
    const instance = new auth.Auth(
      '3a0f6e2a-bf07-45f8-f228-776103260605',
      '丁瑶',
      '123456',
      'AccountService InstitutionService offline_access'
    );
    const token = await instance.getToken();
    res.json({ token });
  } catch (error) {
    console.error('Failed to authenticate:', error);
    res.status(500).json({ error: 'Failed to authenticate' });
  }
});

// API endpoint to get customer list
app.get('/api/customers', async (req, res) => {
  try {
    const customerData = await fetchCustomerData();
    res.json(customerData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer list' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
