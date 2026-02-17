const API_BASE = "http://localhost:8000";

const handleResponse = async (response) => {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const message = data.error || data.detail || response.statusText || "API request failed";
    const error = new Error(message);
    error.status = response.status;
    error.payload = data;
    throw error;
  }
  return response.json();
};

export const getProjects = async () => {
  const response = await fetch(`${API_BASE}/projects`, {
    headers: { Accept: "application/json" },
  });
  return handleResponse(response);
};

export const searchProjects = async (query) => {
  const response = await fetch(`${API_BASE}/search?query=${encodeURIComponent(query)}`, {
    headers: { Accept: "application/json" },
  });
  return handleResponse(response);
};

export const invest = async (projectId, amount) => {
  const response = await fetch(`${API_BASE}/invest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      project_id: projectId,
      amount,
    }),
  });
  return handleResponse(response);
};

export const createProject = async ({ title, description, funding_goal, category }) => {
  const response = await fetch(`${API_BASE}/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      title,
      description,
      funding_goal,
      ...(category ? { category } : {}),
    }),
  });
  return handleResponse(response);
};

export const deleteProject = async (projectId) => {
  const response = await fetch(`${API_BASE}/projects/${projectId}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
    },
  });
  return handleResponse(response);
};
