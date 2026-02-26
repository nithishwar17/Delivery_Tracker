const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token
    ? {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    : { 'Content-Type': 'application/json' };
};

export const authAPI = {
  async register(
    email: string,
    password: string,
    name: string,
    role: 'admin' | 'driver'
  ) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name, role }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }

    return response.json();
  },

  async login(email: string, password: string) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    return response.json();
  },
};

export const deliveryAPI = {
  async submitDelivery(photoUrl: string, latitude: number, longitude: number) {
    const response = await fetch(`${API_URL}/api/deliveries/submit`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ photoUrl, latitude, longitude }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit delivery');
    }

    return response.json();
  },

  async verifyOTP(deliveryId: string, otp: string) {
    const response = await fetch(`${API_URL}/api/deliveries/verify-otp`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ deliveryId, otp }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to verify OTP');
    }

    return response.json();
  },

  async getDeliveries() {
    const response = await fetch(`${API_URL}/api/deliveries`, {
      method: 'GET',
      headers: getAuthHeader(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch deliveries');
    }

    return response.json();
  },

  async resolveDelivery(id: string) {
    const response = await fetch(`${API_URL}/api/deliveries/${id}/resolve`, {
      method: 'PATCH',
      headers: getAuthHeader(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to resolve delivery');
    }

    return response.json();
  },

  async markDisputed(id: string) {
    const response = await fetch(`${API_URL}/api/deliveries/${id}/dispute`, {
      method: 'PUT',
      headers: getAuthHeader(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to mark as disputed');
    }

    return response.json();
  },
};