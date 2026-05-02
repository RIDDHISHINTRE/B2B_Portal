const BASE_URL = "http://localhost:5000/services";

// GET ALL SERVICES
export const getServices = async () => {
  const res = await fetch(BASE_URL);
  return res.json();
};

// GET SINGLE SERVICE
export const getServiceById = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`);
  return res.json();
};

// CREATE SERVICE
export const createService = async (data, token) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

// UPDATE SERVICE
export const updateService = async (id, data, token) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

// DELETE SERVICE
export const deleteService = async (id, token) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.json();
};