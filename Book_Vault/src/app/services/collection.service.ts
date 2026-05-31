import { inject, Injectable } from '@angular/core';
import {
  forkJoin,
  map,
  Observable,
  of,
  switchMap,
  throwError,
  catchError,
  filter,
  find,
  tap
} from 'rxjs';
import { IRecord, ISaveRecord } from '../models/record';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LocalstorageService } from './localstorage.service';
import { collectionConstants } from '../constants/collections.constant';
import { ICartItem } from '../models/cart';
import { IWishlistItem } from '../models/wishlist';
import { EStatus } from '../enum/status';
import { IStatus } from '../models/status';
import { StatusService } from './status.service';
import { IReview } from '../models/review';
import { AddToCartService } from './add-to-cart.service';

@Injectable({
  providedIn: 'root'
})
export class CollectionService {
  private localStorageSrv = inject(LocalstorageService);
  private http = inject(HttpClient);
  private cartApiUrl = environment.cartApiUrl;
  private recordApiUrl = environment.recordsApiUrl;
  private wishlistApiUrl = environment.wishlistApiUrl;
  private statusSrv = inject(StatusService);
  private addToCartSrv = inject(AddToCartService);

  public addRecord(newRecords: ISaveRecord): Observable<IRecord> {
    return this.http.post<IRecord>(this.recordApiUrl, {
      title: newRecords.firstForm.title,
      artist: newRecords.firstForm.artist,
      genre: newRecords.secondForm.genre,
      releaseYear: !newRecords.secondForm.releaseYear
        ? new Date().getFullYear()
        : new Date(newRecords.secondForm.releaseYear).getFullYear(),
      status: 'NEW',
      contributors: newRecords.secondForm.contributors
        .split(',')
        .map((contributor) => contributor.trim())
        .filter((contributor) => contributor !== ''),
      imgSrc: newRecords.firstForm.imgSrc,
      summary: newRecords.thirdForm.summary,
      reviews: [],
      condition: newRecords.secondForm.condition,
      price: newRecords.firstForm.price === '' ? 0 : newRecords.firstForm.price,
      bookmark: false,
      createdAt: new Date()
    });
  }

  public getRecords(): Observable<IRecord[]> {
    return this.http.get<IRecord[]>(this.recordApiUrl);
  }

  public deleteCard(id: string): Observable<IRecord> {
    return this.http.delete<IRecord>(`${this.recordApiUrl}/${id}`);
  }

  public addToCart(card: IRecord): Observable<ICartItem> {
    const user = this.localStorageSrv.getLocalUser();
    if (!user) {
      return throwError(() => new Error(collectionConstants.UserNotFound));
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

  public updateSummary(newSummary: string, id: string): Observable<IRecord> {
    const url = `${this.recordApiUrl}/${id}`;
    const body = { summary: newSummary };
    return this.http.patch<IRecord>(url, body);
  }

  public getUserWishlist(): Observable<IRecord[]> {
    const user = this.localStorageSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error(collectionConstants.UserNotFound));
    }

    return this.http.get<IWishlistItem[]>(`${this.wishlistApiUrl}?userId=${user.id}`).pipe(
      switchMap((wishlistItems) => {
        if (wishlistItems.length === 0) {
          return of([]);
        }

        const requests = wishlistItems.map((wishlistItem) =>
          this.http.get<IRecord>(`${this.recordApiUrl}/${wishlistItem.recordId}`)
        );

        return forkJoin(requests);
      }),
      catchError((error) => {
        return of([]);
      })
    );
  }

  public deleteFromWishlist(cardId: string): Observable<IWishlistItem> {
    const user = this.localStorageSrv.getLocalUser();

    if (!user) {
      return throwError(() => new Error(collectionConstants.UserNotFound));
    }

    return this.http.get<IWishlistItem[]>(`${this.wishlistApiUrl}?userId=${user.id}`).pipe(
      map((items) => items.find((i) => i.recordId === cardId)),
      switchMap((item) => {
        if (!item) {
          return throwError(() => new Error());
        }

        return this.http.delete<IWishlistItem>(`${this.wishlistApiUrl}/${item.id}`);
      })
    );
  }

  public updateBookmark(id: string, status: boolean): Observable<IRecord> {
    this.statusSrv
      .setStatus(id, status ? EStatus.Wishlist : EStatus.Available)
      .subscribe({ next: (data) => {} });
    return this.http.patch<IRecord>(`${this.recordApiUrl}/${id}`, {
      bookmark: status
    });
  }

  public addToWishlist(card: IRecord): Observable<IWishlistItem> {
    const user = this.localStorageSrv.getLocalUser();
    if (!user) {
      return throwError(() => new Error(collectionConstants.UserNotFound));
    }
    return this.http.post<IWishlistItem>(this.wishlistApiUrl, {
      userId: user.id,
      recordId: card.id
    });
  }

  public updateReviews(recordId: string, reviews: IReview[]) {
    return this.http.patch<IRecord>(`${this.recordApiUrl}/${recordId}`, {
      reviews
    });
  }
}
