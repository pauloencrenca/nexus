async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Ocorreu um erro na comunicação com o servidor.');
  }

  return data;
}

export async function getDashboard() {
  return request('/api/dashboard');
}

export async function getDepartments() {
  return request('/api/departments');
}

export async function createDepartment(data) {
  return request('/api/departments', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function updateDepartment(id, data) {
  return request(`/api/departments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export async function deleteDepartment(id) {
  return request(`/api/departments/${id}`, {
    method: 'DELETE'
  });
}

export async function getUsers(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  return request(`/api/users?${params.toString()}`);
}

export async function getUserOptions() {
  return request('/api/users/options');
}

export async function createUser(data) {
  return request('/api/users', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function updateUser(id, data) {
  return request(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export async function deleteUser(id) {
  return request(`/api/users/${id}`, {
    method: 'DELETE'
  });
}
