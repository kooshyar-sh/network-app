import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export const API_URL = 'http://localhost:3000';

export type Status = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaderRequest {
  id: string;
  companyName: string;
  marketerCode: string;
  rankTitle: string;
  contactPhone: string;
  proofFile: string | null;
  status: Status;
  adminNote: string | null;
  createdAt: string;
  user: { fullName: string; phone: string };
}

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  login(phone: string, password: string) {
    return this.http.post<{ token: string; user: { role: string } }>(`${API_URL}/auth/login`, {
      phone,
      password,
    });
  }

  requests(status: Status) {
    return this.http.get<LeaderRequest[]>(`${API_URL}/admin/leader-requests`, {
      params: { status },
    });
  }

  // تصویر با توکن گرفته می‌شود، پس به‌صورت blob می‌خوانیم
  proof(id: string) {
    return this.http.get(`${API_URL}/admin/leader-requests/${id}/proof`, { responseType: 'blob' });
  }

  review(id: string, approve: boolean, note?: string) {
    return this.http.patch<void>(`${API_URL}/admin/leader-requests/${id}`, { approve, note });
  }
}
