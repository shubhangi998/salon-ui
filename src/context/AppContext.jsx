import React, { createContext, useMemo } from "react";
import useBills from "../hooks/useBills";
import useCustomers from "../hooks/useCustomers";
import useEmployees from "../hooks/useEmployees";
import useCatalog from "../hooks/useCatalog";

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [bills, addBill, updateBill, removeBill] = useBills();
  const [customers, addCustomer, updateCustomer, removeCustomer] = useCustomers();
  const [employees, addEmployee, updateEmployee, removeEmployee] = useEmployees();
  const [services, addService, updateService, removeService] = useCatalog();

  const value = useMemo(
    () => ({
      bills,
      customers,
      employees,
      services,
      addBill,
      updateBill,
      removeBill,
      addCustomer,
      updateCustomer,
      removeCustomer,
      addEmployee,
      updateEmployee,
      removeEmployee,
      addService,
      updateService,
      removeService,
    }),
    [bills, customers, employees, services]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
