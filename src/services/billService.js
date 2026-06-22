import axios from "axios";

import billitemservice from "./billItemService";
import paymentService from "./paymentService";

const normalizeBill = (data) => ({
  id: data.id,
  customerId: data.customerId,
  billNumber: data.billNumber,
  discount: data.discount,
  items: data.items || [],
  payments: data.payments || [],
  createdAt: data.createdAt,
  // computed
  totalAmount: data.totalAmount,
  discountedAmount: data.discountedAmount,
  remainingAmount: data.remainingAmount,
  paidAmount: data.paidAmount,
  status: data.status
});

const billService = {
  async getAll() {
    const response = await axios.get("/api/bills");
    return response.data.map(normalizeBill);
  },
  async create(bill) {
    const payload = {
      customerId: bill.customerId,
      billNumber: bill.billNumber,
      discount: bill.discount,
      paidAmount: bill.paidAmount,
      paymentMode: bill.payments[0].mode.toUpperCase(),
      items: bill.items.map((item) => ({
        serviceCatalogId: item.serviceId,
        employeeId: item.employeeId,
        priceCharged: item.price,
      })),
    };

    const response = await axios.post("/api/bills", payload);
    const [itemsData, paymentsData] = await Promise.all([
      billitemservice.getAllByBillId(response.data.id),
      paymentService.getAllByBillId(response.data.id)
    ]);
    response.data.items = itemsData;
    response.data.payments = paymentsData;
    return normalizeBill(response.data);
  },
  async update(id, updates) {
    const response = await axios.put(`/api/bills/${id}`, updates);
    return normalizeBill(response.data);
  },
  async remove(id) {
    await axios.delete(`/api/bills/${id}`);
  },
  getAllWithCustomerNames(bills, customers) {
    return bills.map((bill) => {
      const customer = customers.find((c) => c.id === bill.customerId);
      return { ...bill, customerName: customer ? customer.name : 'Unknown' };
    });
  },
};

export default billService;
