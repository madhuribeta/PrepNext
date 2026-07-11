/**
 * ExamPrep Hub - Shared Utilities
 * 
 * Common helper functions used across all frontend pages:
 * - Token management (localStorage)
 * - Authentication state checks
 * - API request wrapper with auth headers
 * - Toast notification system
 * - Logout functionality
 * - DOM helpers
 */

// ---------------------
// Constants
// ---------------------

const API_BASE = '/api';
const TOKEN_KEY = 'examprep_token';
const USER_KEY = 'examprep_user';

// ---------------------
// Token Management
// ---------------------

/**
 * Store authentication token and user data in localStorage
 * @param {string} token - JWT token
 * @param {Object} user - User object with name, email, role
 */
function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Get the stored JWT token
 * @returns {string|null} JWT token or null if not found
 */
function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Get the stored user data
 * @returns {Object|null} User object or null
 */
function getUser() {
  const user = localStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
}

/**
 * Check if user is currently logged in
 * @returns {boolean}
 */
function isLoggedIn() {
  return !!getToken();
}

/**
 * Clear stored auth data and redirect to login
 */
function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.href = '/login.html';
}

// ---------------------
// API Request Helper
// ---------------------

/**
 * Make an authenticated API request
 * @param {string} endpoint - API endpoint (e.g., '/auth/login')
 * @param {Object} options - Fetch options
 * @param {string} options.method - HTTP method
 * @param {Object} options.body - Request body (will be JSON.stringify'd)
 * @param {boolean} options.isFormData - If true, don't set Content-Type (for file uploads)
 * @returns {Promise<Object>} Response JSON
 */
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {};

  // Set Content-Type for JSON requests (not FormData)
  if (!options.isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  // Add auth token if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions = {
    method: options.method || 'GET',
    headers: { ...headers, ...options.headers }
  };

  // Add body for non-GET requests
  if (options.body) {
    fetchOptions.body = options.isFormData
      ? options.body
      : JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, fetchOptions);
    const data = await response.json();

    // Handle 401 - Token expired or invalid
    if (response.status === 401) {
      // Only auto-logout if we had a token (session expired)
      if (token) {
        showToast('Session expired. Please log in again.', 'warning');
        setTimeout(() => logout(), 1500);
      }
      return data;
    }

    return data;
  } catch (error) {
    console.error('API Request Error:', error);
    showToast('Network error. Please check your connection.', 'error');
    return { success: false, message: 'Network error occurred.' };
  }
}

// ---------------------
// Toast Notification System
// ---------------------

/**
 * Show a toast notification
 * @param {string} message - Toast message
 * @param {'success'|'error'|'warning'|'info'} type - Toast type
 * @param {number} duration - Auto-dismiss duration in ms (default 4000)
 */
function showToast(message, type = 'info', duration = 4000) {
  // Create container if it doesn't exist
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  // Icon map
  const icons = {
    success: '<i class="bi bi-check-circle-fill"></i>',
    error: '<i class="bi bi-exclamation-circle-fill"></i>',
    warning: '<i class="bi bi-exclamation-triangle-fill"></i>',
    info: '<i class="bi bi-info-circle-fill"></i>'
  };

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast-message toast-${type}`;
  toast.innerHTML = `
    ${icons[type] || icons.info}
    <span>${message}</span>
    <button class="toast-close" aria-label="Close">&times;</button>
  `;

  // Close button handler
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => dismissToast(toast));

  // Add to container
  container.appendChild(toast);

  // Auto dismiss
  setTimeout(() => dismissToast(toast), duration);
}

/**
 * Dismiss a toast with animation
 * @param {HTMLElement} toast - Toast element to dismiss
 */
function dismissToast(toast) {
  if (!toast || toast.classList.contains('dismissing')) return;
  toast.classList.add('dismissing');
  toast.style.animation = 'toastSlideOut 0.3s ease forwards';
  setTimeout(() => toast.remove(), 300);
}

// ---------------------
// DOM Helpers
// ---------------------

/**
 * Safely get element by ID
 * @param {string} id - Element ID
 * @returns {HTMLElement|null}
 */
function getEl(id) {
  return document.getElementById(id);
}

/**
 * Set loading state on a button
 * @param {HTMLButtonElement} btn - Button element
 * @param {boolean} loading - Whether to show loading state
 * @param {string} originalText - Original button text to restore
 */
function setButtonLoading(btn, loading, originalText = '') {
  if (loading) {
    btn.disabled = true;
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<span class="loading-spinner"></span> Please wait...';
  } else {
    btn.disabled = false;
    btn.innerHTML = originalText || btn.dataset.originalText || 'Submit';
  }
}

/**
 * Get the initials from a name (for avatar)
 * @param {string} name - Full name
 * @returns {string} Initials (e.g., "John Doe" → "JD")
 */
function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Redirect based on user role
 * @param {Object} user - User object with role property
 */
function redirectToDashboard(user) {
  if (user.role === 'admin') {
    window.location.href = '/admin/dashboard.html';
  } else {
    window.location.href = '/student/dashboard.html';
  }
}

/**
 * Check auth state and redirect if not logged in
 * Useful for protected pages
 */
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

/**
 * Check auth state and redirect if already logged in
 * Useful for login/register pages
 */
function redirectIfLoggedIn() {
  if (isLoggedIn()) {
    const user = getUser();
    redirectToDashboard(user);
    return true;
  }
  return false;
}

/**
 * Format a date string to a readable format
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

/**
 * Escape HTML to prevent XSS
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
