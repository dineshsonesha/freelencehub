const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => sessionStorage.getItem('token');

async function request(method, path, body = null, auth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, config);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed: ${res.status}`);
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

// ── Auth ───────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data)  => api.postPublic('/users/register', data),
  login:    (data)  => api.postPublic('/users/login',    data),
  googleLogin: (data) => api.postPublic('/users/google', data),
  me:       ()      => api.get('/users/me'),
  profile:  ()      => api.get('/users/profile'),
  addPhone: (phone) => api.post('/users/add-phone', { phone }),
  verifyPhone: (phone, otp) => api.post('/users/verify-phone', { phone, otp }),
  sendVerificationEmail: () => api.post('/users/send-verification-email', {}),
  verifyEmail: (token)      => api.postPublic('/users/verify-email', { token }),
};

// ── Users ──────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll:       ()       => api.get('/users'),
  getById:      (id)     => api.get(`/users/${id}`),
  getProfile:   ()       => api.get('/users/profile'),
  update:       (data)   => api.put('/users/profile', data),
  getDevelopers:()       => api.get('/users/developers'),
};

// ── Tasks ──────────────────────────────────────────────────────────────────
export const tasksApi = {
  create:       (data)   => api.post('/tasks', data),
  getAll:       (params) => {
    // Strip undefined/null so URLSearchParams doesn't produce "key=undefined"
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
};

// ── Proposals ─────────────────────────────────────────────────────────────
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

// ── Projects (Marketplace) ────────────────────────────────────────────────
export const projectsApi = {
  create:   (data) => api.post('/projects', data),
  getAll:   (params) => {
    const q = new URLSearchParams(params || {}).toString();
    return request('GET', `/projects${q ? '?' + q : ''}`);
  },
  getById:  (id)   => api.get(`/projects/${id}`),
  getMine:  ()     => api.get('/projects/my-projects'),
  update:   (id, data) => api.put(`/projects/${id}`, data),
  delete:   (id)   => api.delete(`/projects/${id}`),
  adminGetAll: ()  => api.get('/projects/admin/all'),
  adminSetApproval: (id, status, reason) => api.patch(`/projects/admin/${id}/approval`, { status, reason }),
};

// ── Wallet ───────────────────────────────────────────────────────────────
export const walletApi = {
  get:                ()           => api.get('/wallet'),
  addFunds:           (amount)     => api.post('/wallet/add-funds', { amount }),
  holdEscrow:         (taskId)     => api.post('/wallet/hold-escrow', { taskId }),
  adminReleaseEscrow: (taskId, reason) => api.post('/wallet/admin-release-escrow', { taskId, reason }),
  refundEscrow:       (taskId)     => api.post('/wallet/refund-escrow', { taskId }),
  purchaseProject:    (projectId)  => api.post('/wallet/purchase-project', { projectId }),
  withdraw:           (amount)     => api.post('/wallet/withdraw', { amount }),
  transactions:       ()           => api.get('/wallet/transactions'),
  getTransactions:    ()           => api.get('/wallet/transactions'),
  getAllTransactions:  ()           => api.get('/wallet/all-transactions'),
  // Razorpay
  createOrder:        (amount)     => api.post('/wallet/razorpay-order', { amount }),
  verifyPayment:      (data)       => api.post('/wallet/razorpay-verify', data),
};

// ── Reviews ───────────────────────────────────────────────────────────────
export const reviewsApi = {
  create:       (data)        => api.post('/reviews', data),
  canReview:    (taskId)      => api.get(`/reviews/can-review/${taskId}`),
  getByTask:    (taskId)      => api.get(`/reviews/task/${taskId}`),
  getByDev:     (devId)       => api.get(`/reviews/developer/${devId}`),
  getDevRating: (devId)       => api.get(`/reviews/developer/${devId}/rating`),
  myReviews:    ()            => api.get('/reviews/my-reviews'),
  adminGetAll:  ()            => api.get('/reviews/all'),
  hide:         (id, hide)    => api.patch(`/reviews/${id}/hide`, { hide }),
};

// ── Messages ──────────────────────────────────────────────────────────────
export const messagesApi = {
  getByTask: (taskId)       => api.get(`/messages/task/${taskId}`),
  send:      (taskId, receiverId, message) => api.post('/messages', { taskId, receiverId, message }),
  getConversations:      ()  => api.get('/messages/conversations'),
  getConversationsByUser:()  => api.get('/messages/conversations/by-user'),
  getUnreadCount:        ()  => api.get('/messages/unread-count'),
  markAsRead: (id)          => api.patch(`/messages/${id}/read`, {}),
};

// ── AI Features ───────────────────────────────────────────────────────────
export const aiApi = {
  generateProposal:  (taskId, developerSkills = []) =>
    api.post('/ai/generate-proposal', { taskId, developerSkills }),
  recommendTasks:    (skills = [], preferredBudget, limit = 10) =>
    api.post('/ai/recommend-tasks', { skills, preferredBudget, limit }),
  summarizeDispute:  (taskId) =>
    api.post('/ai/summarize-dispute', { taskId }),
  improveTask:       (data) =>
    api.post('/ai/improve-task', data),
};

// ── Marketplace Purchases ─────────────────────────────────────────────────
export const purchasesApi = {
  mine:           ()           => api.get('/marketplace/purchases/mine'),
  getById:        (id)         => api.get(`/marketplace/purchases/${id}`),
  confirmReceipt: (id)         => api.post(`/marketplace/purchases/${id}/confirm`, {}),
  // Admin
  adminGetAll:    ()           => api.get('/marketplace/admin/purchases'),
  adminDeliver:   (id, data)   => api.post(`/marketplace/admin/purchases/${id}/deliver`, data),
  adminRelease:   (id, reason) => api.post(`/marketplace/admin/purchases/${id}/release`, { reason }),
};

// ── Disputes ─────────────────────────────────────────────────────────────────
export const disputesApi = {
  getAll:        ()                     => api.get('/disputes'),
  raise:         (taskId)               => api.post(`/disputes/${taskId}/raise`, {}),
  resolve:       (taskId, data)         => api.post(`/disputes/${taskId}/resolve`, data),
};
