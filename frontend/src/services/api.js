import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('motobondEmployeeToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = sessionStorage.getItem('motobondEmployeeToken')
    if (error.response?.status === 401 && token && !error.config?.url?.endsWith('/employees/login')) {
      sessionStorage.removeItem('motobondEmployeeToken')
      window.dispatchEvent(new Event('motobond:employee-unauthorized'))
    }
    return Promise.reject(error)
  },
)

export const loginEmployee = async (credentials) =>
  (await api.post('/employees/login', credentials)).data.data
export const registerEmployee = async (employee) =>
  (await api.post('/employees/register', employee)).data.data
export const getEmployeeProfile = async () =>
  (await api.get('/employees/profile')).data.data.employee

export const getProducts = async () => (await api.get('/products')).data.data
export const getProduct = async (id) => (await api.get(`/products/${id}`)).data.data
export const addProduct = async (product) => (await api.post('/products', product)).data.data
export const updateProduct = async (id, product) =>
  (await api.put(`/products/${id}`, product)).data.data
export const updateProductStock = async (id, quantity, operation = 'set') =>
  (await api.put(`/products/${id}/stock`, { quantity, operation })).data.data
export const deleteProduct = async (id) => (await api.delete(`/products/${id}`)).data

export const getVendors = async () => (await api.get('/vendors')).data.data
export const addVendor = async (vendor) => (await api.post('/vendors', vendor)).data.data
export const updateVendor = async (id, vendor) =>
  (await api.put(`/vendors/${id}`, vendor)).data.data
export const deleteVendor = async (id) => (await api.delete(`/vendors/${id}`)).data

export const getInventory = async () => (await api.get('/inventory')).data.data
export const addInventory = async (stock) => (await api.post('/inventory', stock)).data.data

export const getOrders = async () => (await api.get('/orders')).data.data
export const getOrder = async (id) => (await api.get(`/orders/${id}`)).data.data
export const addOrder = async (order) => (await api.post('/orders', order)).data.data
export const updateOrderStatus = async (id, status) =>
  (await api.put(`/orders/${id}/status`, { status })).data.data
export const getStockHistory = async () => (await api.get('/stock-history')).data.data
export const addStockHistory = async (entry) =>
  (await api.post('/stock-history', entry)).data.data

export function getApiErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong'
}

export function getApiSuccessMessage(response, fallback = 'Saved successfully') {
  return response.message || fallback
}

export default api
