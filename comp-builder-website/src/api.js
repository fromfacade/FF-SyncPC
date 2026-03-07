const API_BASE_URL = 'http://localhost:5000/api';

const apiFetch = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        credentials: 'include' // THIS IS CRITICAL FOR HTTP-ONLY COOKIES
    };

    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }

    try {
        const response = await fetch(url, config);
        
        let data;
        // Attempt to parse json
        try {
            data = await response.json();
        } catch(e) {
            data = null;
        }

        if (!response.ok) {
            throw new Error(data?.message || response.statusText);
        }

        return data;
    } catch (error) {
        throw error;
    }
};

export const api = {
    get: (endpoint) => apiFetch(endpoint, { method: 'GET' }),
    post: (endpoint, body) => apiFetch(endpoint, { method: 'POST', body }),
    patch: (endpoint, body) => apiFetch(endpoint, { method: 'PATCH', body }),
    delete: (endpoint) => apiFetch(endpoint, { method: 'DELETE' }),
};

export default api;
