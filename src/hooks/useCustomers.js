import { useState, useEffect } from "react";
import customerService from "../services/customerService";

export default function useCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    async function loadCustomers() {
      try {
        const allCustomers = await customerService.getAll();
        setCustomers(allCustomers);
      } catch (error) {
        console.error("Failed to fetch customers:", error);
      }
    }

    loadCustomers();
  }, []);

  const addCustomer = async (customer) => {
    const created = await customerService.create(customer);
    setCustomers((current) => [...current, created]);
    return created;
  };

  const updateCustomer = async (id, updates) => {
    let updated;
    setCustomers((current) =>
      current.map((item) => {
        if (item.id === id) {
          updated = { ...item, ...updates };
          return updated;
        }

        return item;
      })
    );
    return updated;
  };

  const removeCustomer = async (id) => {
    await customerService.remove(id);
    setCustomers((current) => current.filter((item) => item.id !== id));
  };

  return [customers, addCustomer, updateCustomer, removeCustomer];
}
