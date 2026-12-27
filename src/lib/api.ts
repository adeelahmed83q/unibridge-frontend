import type {
  Application,
  ApplicationsListResponse,
  ApplicationStatus,
  User,
} from '@/types';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: { fields?: Record<string, string[] | undefined> };

  constructor(
    message: string,
    status: number,
    code = 'API_ERROR',
    details?: { fields?: Record<string, string[] | undefined> }
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let inMemoryToken: string | null = null;

export function setSessionToken(token: string | null) {
  inMemoryToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errObj = (payload as { error?: { message?: string; code?: string; details?: ApiError['details'] } })?.error;
    throw new ApiError(
      errObj?.message || `Request failed with status ${response.status}`,
      response.status,
      errObj?.code || 'API_ERROR',
      errObj?.details
    );
  }

  return (payload as { data: T }).data;
}

export const authApi = {
  login: async (input: { email: string; password: string }) => {
    const data = await request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setSessionToken(data.token);
    return data;
  },

  register: async (input: { name: string; email: string; password: string }) => {
    const data = await request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setSessionToken(data.token);
    return data;
  },

  logout: async () => {
    await request<undefined>('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setSessionToken(null);
  },

  me: () => request<{ user: User }>('/auth/me'),
};

export interface ListApplicationsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApplicationStatus | '';
  agentId?: string;
  sortBy?: 'createdAt' | 'firstName' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export const applicationsApi = {
  list: (params: ListApplicationsParams = {}) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.search?.trim()) qs.set('search', params.search.trim());
    if (params.status) qs.set('status', params.status);
    if (params.agentId) qs.set('agentId', params.agentId);
    if (params.sortBy) qs.set('sortBy', params.sortBy);
    if (params.sortOrder) qs.set('sortOrder', params.sortOrder);

    const query = qs.toString();
    return request<ApplicationsListResponse>(`/applications${query ? `?${query}` : ''}`);
  },

  getById: (id: string) => request<{ application: Application }>(`/applications/${id}`),

  create: (formData: FormData) =>
    request<{ application: Application }>('/applications', {
      method: 'POST',
      body: formData,
    }),

  update: (id: string, formData: FormData) =>
    request<{ application: Application }>(`/applications/${id}`, {
      method: 'PATCH',
      body: formData,
    }),

  updateStatus: (id: string, input: { status: ApplicationStatus; note?: string }) =>
    request<{ application: Application }>(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  remove: (id: string) =>
    request<undefined>(`/applications/${id}`, {
      method: 'DELETE',
    }),
};
