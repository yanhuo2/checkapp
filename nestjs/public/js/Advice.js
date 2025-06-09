import axios from 'axios';

class Advice {
  constructor(customerId, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId) {
    this.customerId = customerId;
    this.adviceModuleId = adviceModuleId;
    this.adviceTypeId = adviceTypeId;
    this.promptId = promptId;
    this.adviceText = adviceText;
    this.assignUserId = assignUserId;
    this.adviceUserId = adviceUserId;
  }

  static async create(advice) {
    try {
      const response = await axios.post('/api/advice', advice);
      return response.data;
    } catch (error) {
      console.error('Error creating advice:', error);
      throw error;
    }
  }

  static async read(id) {
    try {
      const response = await axios.get(`/api/advice/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error reading advice:', error);
      throw error;
    }
  }

  static async update(id, updatedAdvice) {
    try {
      const response = await axios.put(`/api/advice/${id}`, updatedAdvice);
      return response.data;
    } catch (error) {
      console.error('Error updating advice:', error);
      throw error;
    }
  }

  static async delete(id) {
    try {
      await axios.delete(`/api/advice/${id}`);
    } catch (error) {
      console.error('Error deleting advice:', error);
      throw error;
    }
  }

  static async getAll() {
    try {
      const response = await axios.get('/api/advice');
      return response.data;
    } catch (error) {
      console.error('Error fetching all advice:', error);
      throw error;
    }
  }

  static async getByCustomerId(customerId) {
    try {
      const response = await axios.get(`/api/advice/by-customer/${customerId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching advice by customer ID:', error);
      throw error;
    }
  }

  static async getByCustomerNumber(customerNumber) {
    try {
      const response = await axios.get(`/api/advice/by-customer-number/${customerNumber}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching advice by customer number:', error);
      throw error;
    }
  }
}

export default Advice;

document.addEventListener('DOMContentLoaded', () => {
  // Example usage of the Advice class
  const fetchAdvice = async () => {
    try {
      const advices = await Advice.getAll();
      const adviceDetailsDiv = document.getElementById('advice-details');
      if (!adviceDetailsDiv) return;
      
      adviceDetailsDiv.innerHTML = '';

      advices.forEach(advice => {
        const card = document.createElement('div');
        card.className = 'bg-white p-4 rounded-lg shadow-md mb-4';
        card.innerHTML = `
          <h4 class="text-lg font-bold">${advice.adviceText}</h4>
          <p>Customer ID: ${advice.customerId}</p>
          <p>Assigned User ID: ${advice.assignUserId}</p>
          <p>Advice User ID: ${advice.adviceUserId}</p>
        `;
        adviceDetailsDiv.appendChild(card);
      });
    } catch (error) {
      console.error('Failed to fetch advice:', error);
    }
  };

  fetchAdvice();
});
