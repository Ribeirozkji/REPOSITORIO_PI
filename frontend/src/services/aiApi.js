// src/services/aiApi.js
import axios from 'axios';

const aiApi = axios.create({
  baseURL: process.env.REACT_APP_AI_URL || 'http://localhost:3002/api'
});

export default aiApi;