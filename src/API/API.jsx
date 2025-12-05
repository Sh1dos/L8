const API_URL = 'http://localhost:3001/api';

export const api = {
  async login(credentials) {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return await response.json();
  },

  async register(userData) {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return await response.json();
  },

  async getFeedbacks() {
    const response = await fetch(`${API_URL}/feedbacks`);
    return await response.json();
  },

  async createFeedback(feedbackData) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/feedbacks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(feedbackData)
    });
    return await response.json();
  },

  async deleteFeedback(id) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/feedbacks/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return await response.json();
  },

  async updateUser(id, userData) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(userData)
    });
    return await response.json();
  },

  async getUsers(token) {
    const response = await fetch(`${API_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return await response.json();
  },

  async toggleBlockUser(id, token) {
  const response = await fetch(`${API_URL}/users/${id}/block`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return await response.json();
}
};
