import axios from 'axios';

// API Configuration
const API_BASE_URL = 'http://localhost:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for authentication
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Generic CRUD operations
export const createCrudService = (endpoint) => ({
  // Get all items with optional filters
  getAll: async (params = {}) => {
    const response = await api.get(`/${endpoint}/api/${endpoint}/`, { params });
    return response.data;
  },

  // Get single item by ID
  getById: async (id) => {
    const response = await api.get(`/${endpoint}/api/${endpoint}/${id}/`);
    return response.data;
  },

  // Create new item
  create: async (data) => {
    const response = await api.post(`/${endpoint}/api/${endpoint}/`, data);
    return response.data;
  },

  // Update item by ID
  update: async (id, data) => {
    const response = await api.put(`/${endpoint}/api/${endpoint}/${id}/`, data);
    return response.data;
  },

  // Partial update item by ID
  partialUpdate: async (id, data) => {
    const response = await api.patch(`/${endpoint}/api/${endpoint}/${id}/`, data);
    return response.data;
  },

  // Delete item by ID
  delete: async (id) => {
    await api.delete(`/${endpoint}/api/${endpoint}/${id}/`);
    return true;
  },

  // Custom action
  customAction: async (action, params = {}, id = null) => {
    const url = id 
      ? `/${endpoint}/api/${endpoint}/${id}/${action}/`
      : `/${endpoint}/api/${endpoint}/${action}/`;
    const response = await api.get(url, { params });
    return response.data;
  },
});

// Specific API services
export const containerApi = createCrudService('containers');
export const nodeApi = createCrudService('nodes');
export const taskApi = createCrudService('tasks');

// Container specific methods
export const containerService = {
  ...containerApi,
  
  // Get containers by type
  getOffices: async () => {
    const response = await api.get('/containers/api/containers/offices/');
    return response.data;
  },
  
  getTeams: async () => {
    const response = await api.get('/containers/api/containers/teams/');
    return response.data;
  },
  
  getPhysical: async () => {
    const response = await api.get('/containers/api/containers/physical/');
    return response.data;
  },
  
  // Get children of a container
  getChildren: async (id) => {
    const response = await api.get(`/containers/api/containers/${id}/children/`);
    return response.data;
  },
  
  // Get nodes in a container
  getNodes: async (id) => {
    const response = await api.get(`/containers/api/containers/${id}/nodes/`);
    return response.data;
  },
  
  // Get container statistics
  getStats: async () => {
    const response = await api.get('/containers/api/containers/stats/');
    return response.data;
  },
};

// Node specific methods
export const nodeService = {
  ...nodeApi,
  
  // Get nodes by container
  getByContainer: async (containerId) => {
    const response = await api.get('/nodes/api/nodes/by_container/', {
      params: { container_id: containerId }
    });
    return response.data;
  },
  
  // Get nodes by user
  getByUser: async (userId) => {
    const response = await api.get('/nodes/api/nodes/by_user/', {
      params: { user_id: userId }
    });
    return response.data;
  },
  
  // Get tasks for a node
  getTasks: async (id) => {
    const response = await api.get(`/nodes/api/nodes/${id}/tasks/`);
    return response.data;
  },
  
  // Get completed tasks for a node
  getCompletedTasks: async (id) => {
    const response = await api.get(`/nodes/api/nodes/${id}/completed_tasks/`);
    return response.data;
  },
  
  // Get pending tasks for a node
  getPendingTasks: async (id) => {
    const response = await api.get(`/nodes/api/nodes/${id}/pending_tasks/`);
    return response.data;
  },
  
  // Get all unique roles
  getRoles: async () => {
    const response = await api.get('/nodes/api/nodes/roles/');
    return response.data;
  },
  
  // Get node statistics
  getStats: async () => {
    const response = await api.get('/nodes/api/nodes/stats/');
    return response.data;
  },
};

// Task specific methods
export const taskService = {
  ...taskApi,
  
  // Mark task as completed
  complete: async (id) => {
    const response = await api.patch(`/tasks/api/tasks/${id}/complete/`);
    return response.data;
  },
  
  // Mark task as not completed
  uncomplete: async (id) => {
    const response = await api.patch(`/tasks/api/tasks/${id}/uncomplete/`);
    return response.data;
  },
  
  // Get completed tasks
  getCompleted: async () => {
    const response = await api.get('/tasks/api/tasks/completed/');
    return response.data;
  },
  
  // Get pending tasks
  getPending: async () => {
    const response = await api.get('/tasks/api/tasks/pending/');
    return response.data;
  },
  
  // Get recent tasks
  getRecent: async (days = 7) => {
    const response = await api.get('/tasks/api/tasks/recent/', {
      params: { days }
    });
    return response.data;
  },
  
  // Get tasks by node
  getByNode: async (nodeId) => {
    const response = await api.get('/tasks/api/tasks/by_node/', {
      params: { node_id: nodeId }
    });
    return response.data;
  },
  
  // Get tasks by container
  getByContainer: async (containerId) => {
    const response = await api.get('/tasks/api/tasks/by_container/', {
      params: { container_id: containerId }
    });
    return response.data;
  },
  
  // Get tasks by user
  getByUser: async (userId) => {
    const response = await api.get('/tasks/api/tasks/by_user/', {
      params: { user_id: userId }
    });
    return response.data;
  },
  
  // Get overdue tasks
  getOverdue: async (days = 7) => {
    const response = await api.get('/tasks/api/tasks/overdue/', {
      params: { days }
    });
    return response.data;
  },
  
  // Get task statistics
  getStats: async () => {
    const response = await api.get('/tasks/api/tasks/stats/');
    return response.data;
  },
};

// Error handling utility
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    return {
      message: data?.error || data?.message || `Server error (${status})`,
      status,
      details: data,
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network error - please check your connection',
      status: 0,
      details: null,
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: 0,
      details: null,
    };
  }
};

export default api;
