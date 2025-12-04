import api from './api';

export const reportService = {
  // Get Sales Report
  getSalesReport: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.type) params.append('type', filters.type);
    
    return api.get(`/reports/sales?${params.toString()}`);
  },

  // Get Inventory Report
  getInventoryReport: () => {
    return api.get('/reports/inventory');
  },

  // Get Transaction Report
  getTransactionReport: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.type) params.append('type', filters.type);
    
    return api.get(`/reports/transactions?${params.toString()}`);
  },

  // Get Analytics
  getAnalytics: () => {
    return api.get('/reports/analytics');
  }
};
