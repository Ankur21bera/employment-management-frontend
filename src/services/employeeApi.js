
import axios from "axios";

const employeeApi = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "https://employment-management-backend.vercel.app/api"}/employee`,
});

employeeApi.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("employeeToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default employeeApi;
