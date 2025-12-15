/**
 * Sample Payment Service
 * Demonstrates service implementation with timing tracking
 */

const axios = require('axios');

class PaymentService {
  constructor(baseURL = 'http://localhost:4003') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 5000
    });
  }

  /**
   * Get payment methods for user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Payment methods
   */
  async getPaymentMethods(userId) {
    try {
      const response = await this.client.get(`/payments/user/${userId}/methods`);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getPaymentMethods');
    }
  }

  /**
   * Process payment
   * @param {Object} paymentData - Payment data
   * @returns {Promise<Object>} Payment result
   */
  async processPayment(paymentData) {
    try {
      const response = await this.client.post('/payments/process', paymentData);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'processPayment');
    }
  }

  /**
   * Get payment history
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Payment history
   */
  async getPaymentHistory(userId) {
    try {
      const response = await this.client.get(`/payments/user/${userId}/history`);
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'getPaymentHistory');
    }
  }

  /**
   * Refund payment
   * @param {string} paymentId - Payment ID
   * @param {number} amount - Refund amount
   * @returns {Promise<Object>} Refund result
   */
  async refundPayment(paymentId, amount) {
    try {
      const response = await this.client.post(`/payments/${paymentId}/refund`, { amount });
      return response.data;
    } catch (error) {
      throw this._handleError(error, 'refundPayment');
    }
  }

  /**
   * Handle errors consistently
   */
  _handleError(error, method) {
    const serviceError = new Error(
      `PaymentService.${method} failed: ${error.message}`
    );
    serviceError.originalError = error;
    serviceError.statusCode = error.response?.status;
    return serviceError;
  }
}

module.exports = PaymentService;
