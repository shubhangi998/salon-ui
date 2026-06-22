import axios from "axios";

const normalizeService = (data) => ({
  id: data.id,
  serviceName: data.serviceName,
  serviceType: data.serviceType,
  price: data.price,
  bodyArea: data.bodyArea,
  createdAt: data.createdAt,
});

const catalogService = {
  async getAll() {
    const response = await axios.get("/api/service-catalog");
    return response.data.map(normalizeService);
  },
  async create(service) {
    const payload = {
      serviceName: service.serviceName,
      serviceType: service.serviceType,
      price: service.price,
      bodyArea: service.bodyArea,
    };
    const response = await axios.post("/api/service-catalog", payload);
    return normalizeService(response.data);
  },
  async update(id, updates) {
    const payload = {
      serviceName: updates.serviceName,
      serviceType: updates.serviceType,
      price: updates.price,
      bodyArea: updates.bodyArea,
    };
    const response = await axios.put(`/api/service-catalog/${id}`, payload);
    return normalizeService(response.data);
  },
  async remove(id) {
        await axios.delete(`/api/service-catalog/${id}`);
  },
};

export default catalogService;
