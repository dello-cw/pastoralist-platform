import api from './api';

const listingService = {
  getAll: (params) => api.get('/listings', { params }),
  getOne: (id) => api.get(`/listings/${id}`),
  
  // Create with FormData for image upload
  create: (formData) => api.post('/listings', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  
  update: (id, data) => api.put(`/listings/${id}`, data),
  delete: (id) => api.delete(`/listings/${id}`),
  getMyListings: (params) => api.get('/listings/my-listings', { params }),
  search: (params) => api.get('/listings/search', { params }),
  
  // Upload images to existing listing
  uploadImages: (id, formData) => api.post(`/listings/${id}/images`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

export default listingService;
