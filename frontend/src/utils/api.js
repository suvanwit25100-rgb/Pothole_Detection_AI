const API_URL = "http://localhost:8000/api";

export const getAuthToken = () => localStorage.getItem("access_token");
export const setAuthToken = (token) => localStorage.setItem("access_token", token);
export const removeAuthToken = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user_profile");
};

export const getUserProfile = () => {
  const profile = localStorage.getItem("user_profile");
  return profile ? JSON.parse(profile) : null;
};
export const setUserProfile = (profile) => localStorage.setItem("user_profile", JSON.stringify(profile));


export const fetchApi = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const headers = {
    ...options.headers,
  };

  // Only append application/json if not sending FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token expired or invalid
    removeAuthToken();
    window.location.href = "/";
    return null;
  }

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.detail || "API Request failed");
  }
  
  return data;
};
