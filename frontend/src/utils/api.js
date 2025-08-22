import axios from 'axios';

// Configure axios with base URL
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  timeout: 30000, // 30 seconds timeout for FHIR queries
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    if (config.data) {
      console.log('📤 Request Data:', config.data);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for logging and error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    console.log('📥 Response Data:', response.data);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.data || error.message);

    // Handle different error types
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout - FHIR server may be slow');
    }

    if (error.response?.status === 404) {
      throw new Error('Backend server not found. Make sure Python backend is running on port 5000');
    }

    if (error.response?.status === 500) {
      throw new Error('Backend server error. Check Python backend logs.');
    }

    if (!error.response) {
      throw new Error('Network error - cannot connect to backend server');
    }

    throw new Error(error.response?.data?.error || error.message || 'Unknown error occurred');
  }
);

/**
 * Query the FHIR backend with natural language
 * @param {string} query - Natural language query
 * @returns {Promise<Object>} FHIR query results
 */
export const queryFHIR = async (query) => {
  try {
    const response = await api.post('/query', { query });
    return response.data;
  } catch (error) {
    console.error('FHIR Query Error:', error);
    throw error;
  }
};

/**
 * Get health status of the backend
 * @returns {Promise<Object>} Health status
 */
export const getHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health Check Error:', error);
    throw error;
  }
};

/**
 * Get query suggestions from backend
 * @param {string} partial - Partial query text
 * @returns {Promise<Array>} Array of suggestions
 */
export const getSuggestions = async (partial) => {
  try {
    const response = await api.get('/suggestions', {
      params: { q: partial }
    });
    return response.data.suggestions || [];
  } catch (error) {
    // Fallback to empty array if suggestions endpoint fails
    console.warn('Suggestions Error:', error);
    return [];
  }
};

/**
 * Get available medical conditions for autocomplete
 * @returns {Promise<Array>} Array of conditions
 */
export const getConditions = async () => {
  try {
    const response = await api.get('/conditions');
    return response.data.conditions || [];
  } catch (error) {
    console.warn('Conditions Error:', error);
    return [];
  }
};

export default api;