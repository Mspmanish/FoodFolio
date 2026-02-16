import { API_BASE_URL } from "../config/apiConfig";

const BASE_URL = API_BASE_URL;

const fetchJson = async (url, options) => {
  const res = await fetch(url, options);
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || "Server error");
  }
  return res.json();
};

export const SignupApi = async ({ name, email, password, image }) => {
  const safeEmail = email.trim().toLowerCase();

  const existing = await fetchJson(
    `${BASE_URL}/users?email=${encodeURIComponent(safeEmail)}`
  );

  if (existing.length > 0) {
    throw new Error("Email already exists");
  }

  return fetchJson(`${BASE_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name.trim(),
      email: safeEmail,
      password,
      image: image ?? null, 
    }),
  });
};


export const LoginApi = async (email, password) => {
  const safeEmail = email.trim().toLowerCase();

  const users = await fetchJson(
    `${BASE_URL}/users?email=${encodeURIComponent(safeEmail)}`
  );

  const user = users[0];
  if (!user) return null;

  return user.password === password ? user : null;
};

export const UpdateUserApi = async (id, data) => {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || "Failed to update user");
  }

  return res.json();
};
