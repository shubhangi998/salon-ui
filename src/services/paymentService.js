import axios from "axios";

const normalizeBillItemList = (data) =>
  data.map((item) => ({
    id: item.id,
    billId: item.billId,
    amount: item.amount,
    mode: item.paymentMode,
    paidAt: item.paidAt,
  }));

const paymentService = {
  async getAllByBillId(billId) {
    const response = await axios.get(`/api/bill/${billId}/payments`);
    return normalizeBillItemList(response.data);
  },
    async create(paymentRequest) {
    const { billId, amount, mode } = paymentRequest;
    const payload = {
      amount,
      paymentMode: mode.toUpperCase(),
    };

    const response = await axios.post(`/api/bill/${billId}/payments`, payload);
    return normalizeBillItemList([response.data]);
  }

};

export default paymentService;