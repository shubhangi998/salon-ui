import { useState, useEffect } from "react";
import catalogService from "../services/catalogService";

export default function useCatalog() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    setServices(catalogService.getAll());
  }, []);

  const addService = (service) => {
    const created = catalogService.create(service);
    setServices((current) => [...current, created]);
  };

  const updateService = (id, updates) => {
    const updated = catalogService.update(id, updates);
    setServices((current) => current.map((item) => (item.id === id ? updated : item)));
  };

  const removeService = (id) => {
    catalogService.remove(id);
    setServices((current) => current.filter((item) => item.id !== id));
  };

  return [services, addService, updateService, removeService];
}
