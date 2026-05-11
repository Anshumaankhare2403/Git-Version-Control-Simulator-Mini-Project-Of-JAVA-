import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

export const initRepo = () => axios.post(`${API_URL}/repo/init`);
export const resetRepo = () => axios.post(`${API_URL}/repo/reset`);
export const fetchHistory = () => axios.get(`${API_URL}/history`);
export const fetchBranches = () => axios.get(`${API_URL}/branches`);
export const fetchActiveBranch = () => axios.get(`${API_URL}/active-branch`);
export const commitCode = (message, author) => axios.post(`${API_URL}/commit`, { message, author });
export const createBranch = (branchName) => axios.post(`${API_URL}/branch/create`, { branchName });
export const switchBranch = (branchName) => axios.post(`${API_URL}/branch/switch`, { branchName });
export const mergeBranch = (sourceBranch) => axios.post(`${API_URL}/merge`, { sourceBranch });

// New File API Endpoints
export const stageFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return axios.post(`${API_URL}/files/add`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
export const getStagedFiles = () => axios.get(`${API_URL}/files/staged`);
export const getCommitDetails = (id) => axios.get(`${API_URL}/commit/${id}`);
export const restoreCommit = (id) => axios.post(`${API_URL}/restore/${id}`);
