import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { IRecord } from '../models/record';
import { IStatus } from '../models/status';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private recordsApiUrl = environment.recordsApiUrl;
  private statusApiUrl = environment.statusApiUrl;

  public getDashboardData(): Observable<{
    records: IRecord[];
    statuses: IStatus[];
  }> {
    return forkJoin({
      records: this.http.get<IRecord[]>(this.recordsApiUrl),
      statuses: this.http.get<IStatus[]>(this.statusApiUrl)
    });
  }
}
