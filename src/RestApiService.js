/**
 * Generic REST API Service Client
 * Reusable HTTP client for calling any downstream service
 */

const axios = require('axios');

class RestApiService {
  /**
   * Create a new REST API service client
   * @param {Object} config - Service configuration
   * @param {string} config.baseURL - Base URL for the service
   * @param {string} config.serviceName - Name identifier for the service
   * @param {number} config.timeout - Request timeout in milliseconds (default: 5000)
   * @param {Object} config.headers - Default headers to include
   */
  constructor(config = {}) {
    this.serviceName = config.serviceName || 'unknown-service';
    this.baseURL = config.baseURL;
    this.timeout = config.timeout || 5000;
    this.defaultHeaders = config.headers || {};
    
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
        ...this.defaultHeaders
      }
    });
  }

  /**
   * Make a GET request
   * @param {string} path - API endpoint path
   * @param {Object} options - Request options (headers, params, etc.)
   * @returns {Promise<Object>} Response data
   */
  async get(path, options = {}) {
    return this._request('GET', path, null, options);
  }

  /**
   * Make a POST request
   * @param {string} path - API endpoint path
   * @param {Object} data - Request payload
   * @param {Object} options - Request options (headers, params, etc.)
   * @returns {Promise<Object>} Response data
   */
  async post(path, data, options = {}) {
    return this._request('POST', path, data, options);
  }

  /**
   * Make a PUT request
   * @param {string} path - API endpoint path
   * @param {Object} data - Request payload
   * @param {Object} options - Request options (headers, params, etc.)
   * @returns {Promise<Object>} Response data
   */
  async put(path, data, options = {}) {
    return this._request('PUT', path, data, options);
  }

  /**
   * Make a PATCH request
   * @param {string} path - API endpoint path
   * @param {Object} data - Request payload
   * @param {Object} options - Request options (headers, params, etc.)
   * @returns {Promise<Object>} Response data
   */
  async patch(path, data, options = {}) {
    return this._request('PATCH', path, data, options);
  }

  /**
   * Make a DELETE request
   * @param {string} path - API endpoint path
   * @param {Object} options - Request options (headers, params, etc.)
   * @returns {Promise<Object>} Response data
   */
  async delete(path, options = {}) {
    return this._request('DELETE', path, null, options);
  }

  /**
   * Internal method to make HTTP requests
   * @private
   */
  async _request(method, path, data, options = {}) {
    const config = {
      method,
      url: path,
      ...options
    };

    if (data) {
      config.data = data;
    }

    try {
      const response = await this.client.request(config);
      return {
        success: true,
        data: response.data,
        status: response.status,
        headers: response.headers
      };
    } catch (error) {
      // Extract useful error information
      const errorInfo = {
        success: false,
        serviceName: this.serviceName,
        error: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      };

      // Re-throw with enriched error information
      const enhancedError = new Error(`${this.serviceName}: ${error.message}`);
      enhancedError.details = errorInfo;
      enhancedError.originalError = error;
      throw enhancedError;
    }
  }

  /**
   * Get the service name
   * @returns {string}
   */
  getServiceName() {
    return this.serviceName;
  }

  /**
   * Get the base URL
   * @returns {string}
   */
  getBaseURL() {
    return this.baseURL;
  }
}

module.exports = RestApiService;
