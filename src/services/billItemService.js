import axios from "axios";

const normalizeBillItemList = (data) =>
  data.map((item) => ({
    id: item.id,
    billId: item.billId,
    serviceId: item.serviceCatalogId,
    employeeId: item.employeeId,
    price: item.priceCharged,
    serviceName: item.serviceCatalogName,
    employeeName: item.employeeName,
    serviceCatalogPrice: item.serviceCatalogPrice,
    bodyArea: item.bodyArea,
  }));

const billItemService = {
  async getAllByBillId(billId) {
    const response = await axios.get(`/api/bill/${billId}/bill-items`);
    return normalizeBillItemList(response.data);
  },
};

export default billItemService;