import api from './api';

const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getPublicProfile: (id) => api.get(`/users/${id}`),
  getReviews: (id) => api.get(`/reviews/user/${id}`),
};

export default userService;
