import { useState, useEffect } from "react";
import billService from "../services/billService";

export default function useBills() {
  const [bills, setBills] = useState([]);

  useEffect(() => {
    const loadBills = async () => {
      const billsData = await billService.getAll();
      setBills(billsData);
    };
    loadBills();
  }, []);

  const addBill = async (bill) => {
    const created = await billService.create(bill);
    setBills((current) => [...current, created]);
  };

  const updateBill = async (id, updates) => {
    const updated = await billService.update(id, updates);
    setBills((current) => current.map((bill) => (bill.id === id ? updated : bill)));
  };

  const removeBill = async (id) => {
    await billService.remove(id);
    setBills((current) => current.filter((bill) => bill.id !== id));
  };

  return [bills, addBill, updateBill, removeBill];
}
