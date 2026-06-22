export default {
  calculateBillTotal(service) {
    if (!service) return 0;
    return service.price || 0;
  },
};
