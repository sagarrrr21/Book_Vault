import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { forkJoin, Observable, switchMap, throwError } from 'rxjs';
import { IStatus } from '../models/status';
import { HttpClient } from '@angular/common/http';
import { LocalstorageService } from './localstorage.service';
import { statusConstants } from '../constants/status.constants';

@Injectable({
  providedIn: 'root'
})
export class StatusService {
  private statusApiUrl = environment.statusApiUrl;
  private http = inject(HttpClient);
  private localSrv = inject(LocalstorageService);

  public getStatus(): Observable<IStatus[]> {
    const user = this.localSrv.getLocalUser();
    if (!user) {
      return throwError(() => new Error(statusConstants.UserNotFound));
    }
    return this.http.get<IStatus[]>(`${this.statusApiUrl}?userId=${user.id}`);
  }

  public setStatus(recordId: string, bookStatus: string): Observable<IStatus> {
    const user = this.localSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error(statusConstants.UserNotFound));
    }

    return this.http.get<IStatus[]>(`${this.statusApiUrl}?userId=${user.id}`).pipe(
      switchMap((statusItems) => {
        const matchedItem = statusItems.find((item) => item.recordId === recordId);
        if (matchedItem) {
          return this.http.patch<IStatus>(`${this.statusApiUrl}/${matchedItem.id}`, {
            status: bookStatus
          });
        }

        return this.http.post<IStatus>(this.statusApiUrl, {
          userId: user.id,
          recordId,
          status: bookStatus
        });
      })
    );
  }

  public getRecordStatus(recordId: string): Observable<string> {
    const user = this.localSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error(statusConstants.UserNotFound));
    }

    return this.http
      .get<IStatus[]>(`${this.statusApiUrl}?userId=${user.id}&recordId=${recordId}`)
      .pipe(
        switchMap((items) => {
          if (!items.length) {
            return throwError(() => new Error('Status not found'));
          }

          return [items[0].status];
        })
      );
  }
}
