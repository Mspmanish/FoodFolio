import { API_BASE_URL } from "../config/apiConfig";

const BASE_URL = `${API_BASE_URL}/diets`;

export const getDietsByUser = async (userId) => {
  const res = await fetch(`${BASE_URL}?userId=${encodeURIComponent(userId)}`);
  return await res.json();
};

export const createDiet = async (diet) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(diet),
  });
  return await res.json();
};

export const updateDiet = async (id, diet) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(diet),
  });
  return await res.json();
};

export const deleteDiet = async (id) => {
  await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
};
