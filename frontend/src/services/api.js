import axios from 'axios';

const API = axios.create({
    baseURL: '/api',
    withCredentials: true,
});

// Request interceptor — attach auth token
API.interceptors.request.use((config) => {
    const stored = localStorage.getItem('dnfactory_user');
    if (stored) {
        try {
            const user = JSON.parse(stored);
            if (user.token) {
                config.headers.Authorization = `Bearer ${user.token}`;
            }
        } catch {
            // ignore parse errors
        }
    }
    return config;
});

// Response interceptor — auto-refresh on 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) reject(error);
        else resolve(token);
    });
    failedQueue = [];
};

API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Skip refresh for auth endpoints
        const skipPaths = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
        if (skipPaths.some(p => originalRequest.url?.includes(p))) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((token) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return API(originalRequest);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const { data } = await API.post('/auth/refresh');
                // Update stored user with new token
                const stored = localStorage.getItem('dnfactory_user');
                if (stored) {
                    const user = JSON.parse(stored);
                    user.token = data.token;
                    localStorage.setItem('dnfactory_user', JSON.stringify(user));
                }
                processQueue(null, data.token);
                originalRequest.headers.Authorization = `Bearer ${data.token}`;
                return API(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                localStorage.removeItem('dnfactory_user');
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

// ── Auth ──
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const logoutUser = () => API.post('/auth/logout');
export const refreshToken = () => API.post('/auth/refresh');
export const forgotPassword = (data) => API.post('/auth/forgot-password', data);
export const resetPasswordApi = (data) => API.post('/auth/reset-password', data);
export const getProfile = () => API.get('/auth/me');
export const updateProfileApi = (data) => API.put('/auth/profile', data);
export const getMyOrders = () => API.get('/auth/orders');
export const addToWishlistApi = (productId) => API.post('/auth/wishlist', { productId });
export const removeFromWishlistApi = (productId) => API.delete(`/auth/wishlist/${productId}`);

// ── Products ──
export const getProducts = (params) => API.get('/products', { params });
export const getFeaturedProducts = () => API.get('/products/featured');
export const getProductBySlug = (slug) => API.get(`/products/${slug}`);
export const getProductById = (id) => API.get(`/products/id/${id}`);
export const createProduct = (data) => API.post('/products', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
});
export const updateProduct = (id, data) => API.put(`/products/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// ── Categories ──
export const getCategories = () => API.get('/categories');
export const getCategoryTree = () => API.get('/categories?tree=true');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// ── Orders ──
export const createOrder = (data) => API.post('/orders', data);
export const getOrderById = (id) => API.get(`/orders/${id}`);
export const getAllOrders = (params) => API.get('/orders', { params });
export const updateOrderStatus = (id, data) => API.put(`/orders/${id}/status`, data);
export const getDashboardStats = () => API.get('/orders/dashboard/stats');

export default API;
