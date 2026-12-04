import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const analyzeRepository = async (githubUrl) => {
  const response = await api.post("/repos/analyze", {
    githubUrl,
  });

  return response.data;
};

export default api;