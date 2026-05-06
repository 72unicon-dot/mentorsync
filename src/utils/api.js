import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const transcribeAudio = async (audioBlob) => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  
  const response = await axios.post(`${API_BASE_URL}/transcribe`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data.text;
};

export const extractPdfText = async (pdfFile) => {
  const formData = new FormData();
  formData.append('pdf', pdfFile);
  
  const response = await axios.post(`${API_BASE_URL}/extract-pdf`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data.text;
};

export const analyzeContent = async (type, content, referenceText = null) => {
  const response = await axios.post(`${API_BASE_URL}/analyze`, { type, content, referenceText });
  return response.data;
};
