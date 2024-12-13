document.addEventListener('DOMContentLoaded', async () => {
  const phone = '15079371949';

  try {
    const response = await fetch(`/api/checkin-data?phone=${phone}`);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const checkinData = await response.json();

    if (checkinData) {
      document.getElementById('advice-text').textContent = checkinData.adviceText;
      document.getElementById('checkin-type').textContent = checkinData.checkinType;
      document.getElementById('quantity').textContent = checkinData.quantity;
      document.getElementById('unit').textContent = checkinData.unit;
      document.getElementById('interval').textContent = checkinData.interval;
    } else {
      console.error('No checkin data found for the given phone number.');
    }
  } catch (error) {
    console.error('Error fetching checkin data:', error);
  }
});
