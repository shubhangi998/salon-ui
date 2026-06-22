import axios from "axios";

const normalizeEmployee = (employee) => ({
  ...employee,
  role: employee.designation ?? '',
  phone: employee.phoneNumber ?? "",
});

const employeeService = {
  async getAll() {
    const response = await axios.get("/api/employees");
    return response.data.map(normalizeEmployee);
  },

  async create(employee) {
    const payload = {
      name: employee.name,
      designation: employee.role,
      phoneNumber: employee.phone ?? employee.phoneNumber,
      joiningDate: employee.joiningDate,
      salary: employee.salary,

    };
    const response = await axios.post("/api/employees", payload);
    return normalizeEmployee(response.data);
  },

  async update(employee) {
    const payload = {
      id: employee.id,
      name: employee.name,
      designation: employee.role,
      phoneNumber: employee.phone ?? employee.phoneNumber,
      joiningDate: employee.joiningDate,
      salary: employee.salary,
    };
    const response = await axios.put(`/api/employees/${employee.id}`, payload);
    return normalizeEmployee(response.data);
  },

  async remove(id) {
    await axios.delete(`/api/employees/${id}`);
  },
};

export default employeeService;
