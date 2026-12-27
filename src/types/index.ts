export type Role = 'AGENT' | 'UNIVERSITY';

export type ApplicationStatus = 'PENDING' | 'UNDER_REVIEW' | 'ACCEPTED' | 'REJECTED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface AgentSummary {
  id: string;
  name: string;
  email: string;
}

export interface StatusHistoryItem {
  id: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  note: string | null;
  createdAt: string;
  changedBy: {
    id: string;
    name: string;
    role: Role;
  };
}

export interface Application {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pictureUrl: string;
  status: ApplicationStatus;
  agentId: string;
  agent: AgentSummary;
  createdAt: string;
  updatedAt: string;
  statusHistory?: StatusHistoryItem[];
}

export interface ApplicationStats {
  total: number;
  pending: number;
  underReview: number;
  accepted: number;
  rejected: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApplicationsListResponse {
  items: Application[];
  pagination: Pagination;
  stats: ApplicationStats;
  agents?: AgentSummary[];
}
