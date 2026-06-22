import { useState, useEffect } from "react";
import employeeService from "../services/employeeService";

export default function useEmployees() {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    setEmployees(employeeService.getAll());
  }, []);

  const addEmployee = (employee) => {
    const created = employeeService.create(employee);
    setEmployees((current) => [...current, created]);
  };

  const updateEmployee = (id, updates) => {
    const updated = employeeService.update(id, updates);
    setEmployees((current) => current.map((item) => (item.id === id ? updated : item)));
  };

  const removeEmployee = (id) => {
    employeeService.remove(id);
    setEmployees((current) => current.filter((item) => item.id !== id));
  };

  return [employees, addEmployee, updateEmployee, removeEmployee];
}
