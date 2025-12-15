/**
 * Sample Order Service
 * Demonstrates service implementation with timing tracking
 */

const axios = require('axios');

class OrderService {
  constructor(baseURL = 'http://localhost:4002') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 5000
    });
  }

  /**
   * Get orders for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of orders
   */
  async getOrdersByUserId(userId) {
    try {
      const response = await this.client.get(`/orders/user/${userId}`);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getOrdersByUserId');
    }
  }

  /**
   * Get order by ID
   * @param {string} orderId - Order ID
   * @returns {Promise<Object>} Order object
   */
  async getOrderById(orderId) {
    try {
      const response = await this.client.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getOrderById');
    }
  }

  /**
   * Create new order
   * @param {Object} orderData - Order data
   * @returns {Promise<Object>} Created order
   */
  async createOrder(orderData) {
    try {
      const response = await this.client.post('/orders', orderData);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'createOrder');
    }
  }

  /**
   * Update order status
   * @param {string} orderId - Order ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated order
   */
  async updateOrderStatus(orderId, status) {
    try {
      const response = await this.client.patch(`/orders/${orderId}/status`, { status });
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'updateOrderStatus');
    }
  }

  /**
   * Get order history
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Order history
   */
  async getOrderHistory(userId, options = {}) {
    try {
      const response = await this.client.get(`/orders/user/${userId}/history`, {
        params: options
      });
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getOrderHistory');
    }
  }

  /**
   * Handle errors consistently
   */
  _handleError(error, method) {
    const serviceError = new Error(
      `OrderService.${method} failed: ${error.message}`
    );
    serviceError.originalError = error;
    serviceError.statusCode = error.response?.status;
    return serviceError;
  }
}

module.exports = OrderService;
