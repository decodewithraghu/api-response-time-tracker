/**
 * Sample User Service
 * Demonstrates how to use the timing tracker in a real service
 */

const axios = require('axios');

class UserService {
  constructor(baseURL = 'http://localhost:4001') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 5000
    });
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User object
   */
  async getUserById(userId) {
    try {
      const response = await this.client.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getUserById');
    }
  }

  /**
   * Get user profile with additional data
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile
   */
  async getUserProfile(userId) {
    try {
      const response = await this.client.get(`/users/${userId}/profile`);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getUserProfile');
    }
  }

  /**
   * Update user information
   * @param {string} userId - User ID
   * @param {Object} data - Update data
   * @returns {Promise<Object>} Updated user
   */
  async updateUser(userId, data) {
    try {
      const response = await this.client.put(`/users/${userId}`, data);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'updateUser');
    }
  }

  /**
   * Search users
   * @param {Object} query - Search query
   * @returns {Promise<Array>} Array of users
   */
  async searchUsers(query) {
    try {
      const response = await this.client.get('/users/search', { params: query });
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'searchUsers');
    }
  }

  /**
   * Handle errors consistently
   */
  _handleError(error, method) {
    const serviceError = new Error(
      `UserService.${method} failed: ${error.message}`
    );
    serviceError.originalError = error;
    serviceError.statusCode = error.response?.status;
    return serviceError;
  }
}

module.exports = UserService;
