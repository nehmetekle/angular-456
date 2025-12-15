import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { UserModel, OrderDetail, OrderSummary } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly base = environment.apiBaseUrl || '/api/';

  constructor(private http: HttpClient) {}

  me(): Observable<UserModel> {
    return this.http.get<UserModel>(`${this.base.replace(/\/$/, '')}/me/`);
  }

  update(patch: Partial<UserModel>): Observable<UserModel> {
    return this.http.patch<UserModel>(`${this.base.replace(/\/$/, '')}/me/`, patch as any);
  }

  orders(): Observable<OrderSummary[]> {
    return this.http.get<OrderSummary[]>(`${this.base.replace(/\/$/, '')}/me/orders/`);
  }

  orderDetail(id: string): Observable<OrderDetail> {
    return this.http.get<OrderDetail>(`${this.base.replace(/\/$/, '')}/orders/${id}/`);
  }
}
