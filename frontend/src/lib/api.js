const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

async function request(method, path, body = null, auth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, config);
  } catch (error) {
    throw new Error('Network error. Please check your connection or server status.');
  }

  let data;
  try {
    data = await res.json();
  } catch (error) {
    if (!res.ok) {
      throw new Error(`Server error: ${res.status} ${res.statusText}`);
    }
    return null; // Some responses might be empty 204 No Content
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Request failed: ${res.status}`);
  }

  return data;
}

export const api = {
  get:    (path)        => request('GET',    path),
  post:   (path, body)  => request('POST',   path, body),
  put:    (path, body)  => request('PUT',    path, body),
  patch:  (path, body)  => request('PATCH',  path, body),
  delete: (path)        => request('DELETE', path),
  postPublic: (path, body) => request('POST', path, body, false),
};

export const authApi = {
  register: (data)  => api.postPublic('/users/register', data),
  login:    (data)  => api.postPublic('/users/login',    data),
  googleLogin: (data) => api.postPublic('/users/google', data),
  me:       ()      => api.get('/users/me'),
  profile:  ()      => api.get('/users/profile'),
  sendEmailOtp: () => api.post('/users/send-email-otp', {}),
  verifyEmailOtp: (otp) => api.post('/users/verify-email-otp', { otp }),
  addPhone: () => api.post('/users/send-email-otp', {}),
  verifyPhone: (_phone, otp) => api.post('/users/verify-email-otp', { otp }),
  sendVerificationEmail: () => api.post('/users/send-email-otp', {}),
  verifyEmail: (otp)      => api.post('/users/verify-email', { otp }),
};

export const usersApi = {
  getAll:                    ()    => api.get('/users'),
  getById:                   (id)  => api.get(`/users/${id}`),
  viewById:                  (id)  => api.get(`/users/${id}/view`),
  getClientPublicProfile:    (id)  => api.get(`/users/${id}/client-profile`),
  getDeveloperPublicProfile: (id)  => api.get(`/users/${id}/developer-profile`),
  toggleBlock:               (id)  => api.patch(`/users/${id}/block`, {}),
  getProfile:                ()    => api.get('/users/profile'),
  update:                    (data)=> api.put('/users/profile', data),
  updatePassword:            (data)=> api.put('/users/password', data),
  getDevelopers:             ()    => api.get('/users/developers'),
  addPortfolioItem:          (data)=> api.post('/users/portfolio', data),
  deletePortfolioItem:       (id)  => api.delete(`/users/portfolio/${id}`),
};

export const tasksApi = {
  create:       (data)   => api.post('/tasks', data),
  update:       (id, data) => api.put(`/tasks/${id}`, data),
  getAll:       (params) => {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v != null));
    const q = new URLSearchParams(clean).toString();
    return request('GET', `/tasks${q ? '?' + q : ''}`);
  },
  getById:      (id)     => api.get(`/tasks/${id}`),
  getMyTasks:   ()       => api.get('/tasks/my-tasks'),
  getMyAssigned:()       => api.get('/tasks/my-assigned'),
  updateStatus: (id, status) => api.put(`/tasks/${id}/status`, { status }),
  submit:       (id)     => api.put(`/tasks/${id}/submit`, {}),
  assign:       (id, developerId) => api.put(`/tasks/${id}/assign`, { developerId }),
  delete:       (id)     => api.delete(`/tasks/${id}`),
  getReports:   (id)     => api.get(`/tasks/${id}/reports`),
  submitReport: (id, data) => api.post(`/tasks/${id}/reports`, data),
  updateReport: (taskId, reportId, data) => api.patch(`/tasks/${taskId}/reports/${reportId}`, data),
  getDetail:    (id)     => api.get(`/tasks/${id}/detail`),
};

export const proposalsApi = {
  create:        (data)   => api.post('/proposals', data),
  getByTask:     (taskId) => api.get(`/proposals/task/${taskId}`),
  getMyProposals:()       => api.get('/proposals/my-proposals'),
  getMine:       ()       => api.get('/proposals/my-proposals'),
  getAll:        ()       => api.get('/proposals/all'),          // ADMIN only
  accept:        (id)     => api.put(`/proposals/${id}/accept`),
  reject:        (id)     => api.put(`/proposals/${id}/reject`),
  withdraw:      (id)     => api.delete(`/proposals/${id}`),
};

export const walletApi = {
  get:                ()           => api.get('/wallet'),
  addFunds:           (amount)     => api.post('/wallet/add-funds', { amount }),
  holdEscrow:         (taskId)     => api.post('/wallet/hold-escrow', { taskId }),
  adminReleaseEscrow: (taskId, reason) => api.post('/wallet/admin-release-escrow', { taskId, reason }),
  refundEscrow:       (taskId)     => api.post('/wallet/refund-escrow', { taskId }),
  withdraw:           (amount)     => api.post('/wallet/withdraw', { amount }),
  transactions:       ()           => api.get('/wallet/transactions'),
  getTransactions:    ()           => api.get('/wallet/transactions'),
  getAllTransactions:  ()           => api.get('/wallet/all-transactions'),
  getAdminStats:      ()           => api.get('/wallet/admin-stats'),
  createOrder:        (amount)     => api.post('/wallet/razorpay-order', { amount }),
  verifyPayment:      (data)       => api.post('/wallet/razorpay-verify', data),
};

export const marketplaceApi = {
  listProjects:       (params) => {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, value]) => value != null && value !== ''));
    const query = new URLSearchParams(clean).toString();
    return request('GET', `/projects${query ? `?${query}` : ''}`);
  },
  getProject:         (projectId) => api.get(`/projects/${projectId}`),
  createProject:      (payload) => api.post('/projects', payload),
  updateProject:      (projectId, payload) => api.put(`/projects/${projectId}`, payload),
  deleteProject:      (projectId) => api.delete(`/projects/${projectId}`),
  resubmitProject:    (projectId) => api.post(`/projects/${projectId}/resubmit`, {}),
  myProjects:         () => api.get('/projects/my-projects'),
  myPurchases:        () => api.get('/projects/my-purchases'),
  mySales:            () => api.get('/projects/my-sales'),

  createPurchaseOrder: (projectId) => api.post(`/projects/${projectId}/purchase-order`, {}),
  confirmPurchase:     (projectId, paymentData) => api.post(`/projects/${projectId}/purchase-confirm`, paymentData),

  adminGetAll:        () => api.get('/projects/admin/all'),
  adminSetApproval:   (projectId, status, reason) => api.patch(`/projects/admin/${projectId}/approval`, { status, reason }),

  listReviews:        (projectId, params) => {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, value]) => value != null && value !== ''));
    const query = new URLSearchParams(clean).toString();
    return request('GET', `/projects/${projectId}/reviews${query ? `?${query}` : ''}`);
  },
  upsertReview:       (projectId, payload) => api.post(`/projects/${projectId}/reviews`, payload),
  replyReview:        (projectId, reviewId, text) => api.post(`/projects/${projectId}/reviews/${reviewId}/reply`, { text }),

  listComments:       (projectId, params) => {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, value]) => value != null && value !== ''));
    const query = new URLSearchParams(clean).toString();
    return request('GET', `/projects/${projectId}/comments${query ? `?${query}` : ''}`);
  },
  addComment:         (projectId, content, parentCommentId = null) => api.post(`/projects/${projectId}/comments`, { content, parentCommentId }),
  replyComment:       (projectId, commentId, content) => api.post(`/projects/${projectId}/comments/${commentId}/reply`, { content }),
  likeComment:        (commentId) => api.post(`/projects/comments/${commentId}/like`, {}),
  reportComment:      (commentId) => api.post(`/projects/comments/${commentId}/report`, {}),

  updateProjectStatus: (projectId, { status, reason }) => api.patch(`/projects/admin/${projectId}/approval`, { status, reason }),
  getProjectPurchases: (projectId) => api.get(`/projects/${projectId}/purchases`),
};

export const notificationsApi = {
  list:        (params) => {
    const clean = Object.fromEntries(Object.entries(params || {}).filter(([, value]) => value != null && value !== ''));
    const query = new URLSearchParams(clean).toString();
    return request('GET', `/notifications${query ? `?${query}` : ''}`);
  },
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead:    (id) => api.patch(`/notifications/${id}/read`, {}),
  markAllRead: () => api.patch('/notifications/read-all', {}),
};

export const messagesApi = {
  getByTask: (taskId)       => api.get(`/messages/task/${taskId}`),
  send:      (taskId, receiverId, message) => api.post('/messages', { taskId, receiverId, message }),
  getConversations:      ()  => api.get('/messages/conversations'),
  getConversationsByUser:()  => api.get('/messages/conversations/by-user'),
  getUnreadCount:        ()  => api.get('/messages/unread-count'),
  markAsRead: (id)          => api.patch(`/messages/${id}/read`, {}),
  sendSupport:        (taskId, message)              => api.post(`/messages/support/${taskId}`, { message }),
  getSupportMessages: (taskId)                       => api.get(`/messages/support/${taskId}`),
  sendAdminReply:     (taskId, receiverId, message)  => api.post('/messages', { taskId, receiverId, message }),
};

export const disputesApi = {
  getAll:        ()                     => api.get('/disputes'),
  raise:         (taskId, body = {})    => api.post(`/disputes/${taskId}/raise`, body),
  resolve:       (taskId, data)         => api.post(`/disputes/${taskId}/resolve`, data),
};

export const monitoringApi = {
  getDetail:         (taskId)            => api.get(`/monitoring/${taskId}/detail`),

  respondToReport:   (taskId, reportId, data) =>
    api.post(`/monitoring/${taskId}/reports/${reportId}/respond`, data),

  getResponses:      (taskId)            => api.get(`/monitoring/${taskId}/responses`),

  reviewReport:      (taskId, reportId, data) =>
    api.patch(`/monitoring/${taskId}/reports/${reportId}/review`, data),

  calcPreview:       (taskId, pct)       => api.get(`/monitoring/${taskId}/calc?approvedPercent=${pct}`),

  previewResolution: (taskId, data)      => api.post(`/monitoring/${taskId}/resolution/preview`, data),

  executeResolution: (taskId, data)      => api.post(`/monitoring/${taskId}/resolution/execute`, data),
};

export const adminApi = {
  getDashboard:   () => api.get('/admin/dashboard'),
  getCommissions: () => api.get('/admin/commissions'),
};
