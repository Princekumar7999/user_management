import type { User, UserInput, UserListResponse } from './types';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    ...init
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error?.message ?? 'Request failed';
    throw new Error(message);
  }

  return payload;
}

export const userApi = {
  list(params: { page: number; limit: number; search: string }) {
    const query = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
      search: params.search
    });

    return request<UserListResponse>(`/api/users?${query.toString()}`);
  },
  create(input: UserInput) {
    return request<{ data: User }>(`/api/users`, {
      method: 'POST',
      body: JSON.stringify(input)
    });
  },
  update(id: string, input: Partial<UserInput>) {
    return request<{ data: User }>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input)
    });
  },
  remove(id: string) {
    return request<{ data: User }>(`/api/users/${id}`, {
      method: 'DELETE'
    });
  }
};