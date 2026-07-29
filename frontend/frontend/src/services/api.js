import axios from "axios";

// ✅ FIXED: Vite environment variable
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ================= TOKEN ATTACH =================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ================= ERROR HANDLING =================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ================= AUTH API =================
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

// ================= EQUIPMENT API =================
export const equipmentAPI = {
  getAll: (params) => api.get("/equipment", { params }),
  getById: (id) => api.get(`/equipment/${id}`),
  getMyEquipment: () => api.get("/equipment/owner/my-equipment"),
  create: (data) => api.post("/equipment", data),
  update: (id, data) => api.put(`/equipment/${id}`, data),
  delete: (id) => api.delete(`/equipment/${id}`),
};

// ================= DRIVER API =================
export const driverAPI = {
  getMyDrivers: () => api.get("/drivers/my-drivers"),
  getAvailable: (equipmentId) =>
    api.get(`/drivers/available/${equipmentId}`),
  create: (data) => api.post("/drivers", data),
  update: (id, data) => api.put(`/drivers/${id}`, data),
  delete: (id) => api.delete(`/drivers/${id}`),
};

// ================= BOOKING API =================
export const bookingAPI = {
  getEstimate: (data) => api.post("/bookings/estimate", data),

  checkAvailability: (data) =>
    api.post("/bookings/check-availability", data),

  lockSlot: (data) => api.post("/bookings/lock", data),

  confirm: (bookingId) =>
    api.post(`/bookings/${bookingId}/confirm`),

  cancel: (bookingId) =>
    api.post(`/bookings/${bookingId}/cancel`),

  getMyBookings: () => api.get("/bookings/my-bookings"),

  getOwnerBookings: () => api.get("/bookings/owner-bookings"),

  getById: (id) => api.get(`/bookings/${id}`),

  getAlerts: () => api.get("/bookings/alerts/list"),

  markAlertRead: (alertId) =>
    api.put(`/bookings/alerts/${alertId}/read`),
};

// ================= STATS API =================
export const statsAPI = {
  getFarmerStats: () => api.get("/stats/farmer"),
  getOwnerStats: () => api.get("/stats/owner"),
  getAdminStats: () => api.get("/stats/admin"),
};

export default api;