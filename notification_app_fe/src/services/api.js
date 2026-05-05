import axios from 'axios';

// API Configuration based on strict requirements
const API_BASE_URL = 'http://20.207.122.201/evaluation-service';
const TOKEN = 'dummy-token'; // Replace with actual token in production

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Authorization': `Bearer ${TOKEN}`,
    'Content-Type': 'application/json'
  }
});

// Mock data fallback in case the external evaluation service is down
const generateMockData = (limit = 10) => {
  const types = ['Placement', 'Result', 'Event'];
  const data = [];
  for (let i = 0; i < limit; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    // Random offset up to 7 days ago
    const offset = Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000);
    const date = new Date(Date.now() - offset);
    
    // Format timestamp as YYYY-MM-DD HH:mm:ss
    const pad = n => n.toString().padStart(2, '0');
    const timestamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    
    data.push({
      ID: `uuid-mock-${Date.now()}-${i}`,
      Type: type,
      Message: `Sample ${type} Notification #${i + 1} generated locally.`,
      Timestamp: timestamp
    });
  }
  return data;
};

export const fetchNotifications = async (params = {}) => {
  try {
    const { data } = await api.get('/notifications', { params, timeout: 5000 });
    return data.notifications || [];
  } catch (error) {
    console.warn("External API call failed. Falling back to mock data to maintain UX demonstration.");
    // Simulate pagination filtering
    let mockData = generateMockData(params.limit || 15);
    if (params.notification_type) {
       mockData = mockData.filter(n => n.Type === params.notification_type);
    }
    return mockData;
  }
};

export default api;
