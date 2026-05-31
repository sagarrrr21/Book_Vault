import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IRecord } from '../models/record';
import { forkJoin, Observable, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalstorageService } from './localstorage.service';
import { ICartItem } from '../models/cart';

@Injectable({
  providedIn: 'root'
})
export class RecordService {
  private recordsApiUrl = environment.recordsApiUrl;
  private localStorageSrv = inject(LocalstorageService);
  private cartApiUrl = environment.cartApiUrl;
  private http = inject(HttpClient);

  public getRecords(): Observable<IRecord[]> {
    const user = this.localStorageSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error());
    }

    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      switchMap((cartItems) => {
        const requests = cartItems.map((item) =>
          this.http.get<IRecord>(`${this.recordsApiUrl}/${item.recordId}`)
        );
        return forkJoin(requests);
      })
    );
  }
}
