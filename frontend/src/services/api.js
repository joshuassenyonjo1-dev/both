import axios from 'axios';

// Point this to your Django backend server
const API_BASE_URL = 'http://localhost:8000/api'; 

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// DEFENSE POINT: Security Interceptor
// This automatically grabs the user's login token and attaches it to EVERY 
// request so you don't have to manually type it out 50 times in your components.
api.interceptors.request.use(
    (config) => {
        // Checks both session and local storage just in case
        const token = sessionStorage.getItem('token') || localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// --- 1. Authentication ---
export const authService = {
    login: (credentials) => api.post('/token/', credentials), 
    refreshToken: (refresh) => api.post('/token/refresh/', { refresh }),
};

// --- 2. Student Features ---
export const studentService = {
    getProfile: () => api.get('/users/profile/'),
    getPlacementDetails: () => api.get('/placements/'),
    getLogs: () => api.get('/logs/'),
    submitLog: (logData) => api.post('/logs/', logData),
    getEvaluations: () => api.get('/evaluations/'),
};

// --- 3. Supervisor Features ---
export const supervisorService = {
    getAssignedInterns: () => api.get('/placements/?role=supervisor'),
    getPendingLogs: () => api.get('/logs/?status=SUBMITTED'),
    
    // This connects straight to the un-bypassable State Machine we built!
    reviewLog: (logId, data) => api.patch(`/logs/${logId}/`, data),
    
    // Connects to the automatic weighted score calculator
    submitEvaluation: (evalData) => api.post('/evaluations/', evalData),
};

// --- 4. Admin / Registrar Features ---
export const adminService = {
    getAllUsers: () => api.get('/users/'),
    getAllPlacements: () => api.get('/placements/'),
    getAllLogs: () => api.get('/logs/'),
    
    // If your Recharts need aggregated data, it comes from here
    getSystemStats: () => api.get('/dashboards/admin-stats/') 
};

// --- 5. The Tripwire Notifications ---
export const notificationService = {
    getUnread: () => api.get('/notifications/'),
    markAsRead: (id) => api.patch(`/notifications/mark-read/${id}/`, { is_read: true }),
};

export default api;