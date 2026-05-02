import axios from "axios";

const ADMIN_BASE_URL = "http://localhost:5000/admin";
const BUSINESS_BASE_URL = "http://localhost:5000/business";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Dashboard
export const getDashboardStats = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/stats`, {
    headers: authHeaders(),
  });
  return response.data;
};

// Command Centre Stats
export const getCommandCentreStats = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/command-centre/stats`, {
    headers: authHeaders(),
  });
  return response.data;
};

// Users
export const getAllUsers = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/users`, {
    headers: authHeaders(),
  });
  return response.data;
};

// Businesses
export const getAllBusinesses = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/businesses`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const updateBusinessStatus = async (id, status, rejectionReason) => {
  const response = await axios.put(
    `${ADMIN_BASE_URL}/businesses/${id}/status`,
    { status, rejectionReason },
    { headers: authHeaders() }
  );
  return response.data;
};

export const toggleBusinessFeature = async (id, feature, enabled) => {
  const response = await axios.put(
    `${ADMIN_BASE_URL}/businesses/${id}/feature`,
    { feature, enabled },
    { headers: authHeaders() }
  );
  return response.data;
};

// Email Templates
export const getEmailTemplates = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/email-templates`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const createEmailTemplate = async (templateData) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/email-templates`, templateData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const updateEmailTemplate = async (id, templateData) => {
  const response = await axios.put(`${ADMIN_BASE_URL}/email-templates/${id}`, templateData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const deleteEmailTemplate = async (id) => {
  const response = await axios.delete(`${ADMIN_BASE_URL}/email-templates/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

// Testimonials
export const getTestimonials = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/testimonials`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const createTestimonial = async (testimonialData) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/testimonials`, testimonialData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const updateTestimonial = async (id, testimonialData) => {
  const response = await axios.put(`${ADMIN_BASE_URL}/testimonials/${id}`, testimonialData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const deleteTestimonial = async (id) => {
  const response = await axios.delete(`${ADMIN_BASE_URL}/testimonials/${id}`, {
    headers: authHeaders(),
  });
  return response.data;
};

// Settings
export const getAdminSettings = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/settings`, {
    headers: authHeaders(),
  });
  return response.data;
};

export const updateAdminSettings = async (settingsData) => {
  const response = await axios.put(`${ADMIN_BASE_URL}/settings`, settingsData, {
    headers: authHeaders(),
  });
  return response.data;
};

// Email Campaign
export const sendEmailCampaign = async (campaignData) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/send-email`, campaignData, {
    headers: authHeaders(),
  });
  return response.data;
};

export const getEmailLogs = async () => {
  const response = await axios.get(`${ADMIN_BASE_URL}/email-logs`, {
    headers: authHeaders(),
  });
  return response.data;
};

// Legacy functions (keeping for compatibility)
export const getAdminBusinesses = async () => {
  const response = await axios.get(BUSINESS_BASE_URL, {
    headers: authHeaders(),
  });
  return response.data;
};