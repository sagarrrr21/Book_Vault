import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { catchError, forkJoin, map, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { IRecord } from '../models/record';
import { HttpClient } from '@angular/common/http';
import { LocalstorageService } from './localstorage.service';
import { WishlistConstants } from '../constants/wishlist.constant';
import { IWishlistItem } from '../models/wishlist';
import { ICartItem } from '../models/cart';
import { EStatus } from '../enum/status';
import { StatusService } from './status.service';
import { AddToCartService } from './add-to-cart.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private http = inject(HttpClient);
  private localUserSrv = inject(LocalstorageService);
  private statusSrv = inject(StatusService);
  private addToCartSrv = inject(AddToCartService);
  private wishlistApiUrl = environment.wishlistApiUrl;
  private recordsApiUrl = environment.recordsApiUrl;
  private cartApiUrl = environment.cartApiUrl;

  public getUserWishlistRecords(): Observable<IRecord[]> {
    const user = this.localUserSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error(WishlistConstants.UserNotFound));
    }

    return this.http.get<IWishlistItem[]>(`${this.wishlistApiUrl}?userId=${user.id}`).pipe(
      switchMap((wishlistItems) => {
        if (wishlistItems.length === 0) {
          return of([]);
        }

        const requests = wishlistItems.map((wishlistItem) =>
          this.http.get<IRecord>(`${this.recordsApiUrl}/${wishlistItem.recordId}`)
        );

        return forkJoin(requests);
      }),
      catchError(() => {
        return of([]);
      })
    );
  }

  public DeleteFromWishlist(cardId: string): Observable<IWishlistItem> {
    const user = this.localUserSrv.getLocalUser();
    if (!user) {
      return throwError(() => new Error(WishlistConstants.UserNotFound));
    }
    return this.http.get<IWishlistItem[]>(`${this.wishlistApiUrl}?userId=${user.id}`).pipe(
      map((items) => items.find((i) => i.recordId == cardId)),
      switchMap((item) => {
        if (!item) return throwError(() => new Error());
        return this.http.delete<IWishlistItem>(`${this.wishlistApiUrl}/${item.id}`);
      })
    );
  }

  public isBookExist(bookId: string): Observable<boolean> {
    const user = this.localUserSrv.getLocalUser();
    if (!user) {
      return of(false);
    }

    return this.http
      .get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}&recordId=${bookId}`)
      .pipe(
        map((items) => items.length > 0),
        catchError(() => of(false))
      );
  }

  public updateBookmark(id: string, status: boolean): Observable<IRecord> {
    return this.http.patch<IRecord>(`${this.recordsApiUrl}/${id}`, {
      bookmark: status
    });
  }

  public addToCart(card: IRecord): Observable<ICartItem> {
    const user = this.localUserSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error(WishlistConstants.UserNotFound));
    }

    this.statusSrv.setStatus(card.id, EStatus.InCart).subscribe();
    return this.http
      .get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}&recordId=${card.id}`)
      .pipe(
        switchMap((items) => {
          if (items.length > 0) {
            const existingItem = items[0];

            return this.http.patch<ICartItem>(`${this.cartApiUrl}/${existingItem.id}`, {
              quantity: existingItem.quantity + 1
            });
          }

          const newCartItem: ICartItem = {
            userId: user.id,
            recordId: card.id,
            quantity: 1
          };

          return this.http.post<ICartItem>(this.cartApiUrl, newCartItem);
        }),
        tap(() => {
          this.addToCartSrv.updateCartCount();
        })
      );
  }
}
