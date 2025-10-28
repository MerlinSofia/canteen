// src/api.js
const API_BASE_URL = 'http://localhost:3000/api';

export const API_ENDPOINTS = {
  // Admin endpoints
  ADMIN_LOGIN: `${API_BASE_URL}/admin/login`,
  ADMIN_LOGOUT: `${API_BASE_URL}/admin/logout`,
  ADMIN_STATS: `${API_BASE_URL}/admin/stats`,
  ADMIN_ORDERS_RECENT: `${API_BASE_URL}/admin/orders/recent`,
  ADMIN_POPULAR_ITEMS: `${API_BASE_URL}/admin/items/popular`,
  ADMIN_FOOD_ITEMS: `${API_BASE_URL}/admin/food-items`,
  ADMIN_CHECK_AUTH: `${API_BASE_URL}/admin/check-auth`,
  
  // Frontend endpoints
  HOME: `${API_BASE_URL}/home`,
  MENU: `${API_BASE_URL}/menu`,
  CATEGORIES_ACTIVE: `${API_BASE_URL}/content/categories/active`,
  FEATURED_ITEMS: `${API_BASE_URL}/content/featured-items`,
  ACTIVE_FOOD_ITEMS: `${API_BASE_URL}/content/food-items/active`,
  
  // Utility endpoints
  HEALTH: `${API_BASE_URL}/health`,
  TEST_DB: `${API_BASE_URL}/test-db`
};

export default API_BASE_URL;