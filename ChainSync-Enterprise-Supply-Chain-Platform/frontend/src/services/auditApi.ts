import api from './api';

export interface AuditLog {
  id?: string;
  action: string;
  resource: string;
  details: string;
  userEmail: string;
  timestamp: string;
}

export const getAuditLogs = async (): Promise<AuditLog[]> => {
  const res = await api.get<AuditLog[]>('/api/v1/audit');
  return res.data;
};
