import axios from "axios";

const normalizeCustomer = (customer) => ({
  ...customer,
  phone: customer.phone ?? customer.phoneNumber ?? "",
});

const customerService = {
  async getAll() {
    const response = await axios.get("/api/customers");
    return response.data.map(normalizeCustomer);
  },

  async create(customer) {
    const payload = {
      name: customer.name,
      phoneNumber: customer.phone ?? customer.phoneNumber,
    };
    const response = await axios.post("/api/customers", payload);
    return normalizeCustomer(response.data);
  },

  async update(customer) {
    const payload = {
      id: customer.id,
      name: customer.name,
      phoneNumber: customer.phone ?? customer.phoneNumber,
    };
    const response = await axios.put(`/api/customers/${customer.id}`, payload);
    return normalizeCustomer(response.data);
  },

  async remove(id) {
    await axios.delete(`/api/customers/${id}`);
  },
};

export default customerService;
