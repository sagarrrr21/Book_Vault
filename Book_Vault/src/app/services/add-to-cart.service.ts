import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { BehaviorSubject, forkJoin, map, Observable, of, switchMap, throwError, tap } from 'rxjs';
import { LocalstorageService } from './localstorage.service';
import { IRecord } from '../models/record';
import { ICartItem, IUserCart } from '../models/cart';
import { addToCartConstants } from '../constants/addToCart.constants';

@Injectable({
  providedIn: 'root'
})
export class AddToCartService {
  private http = inject(HttpClient);
  private localUserService = inject(LocalstorageService);
  private recordsApiUrl = environment.recordsApiUrl;
  private cartApiUrl = environment.cartApiUrl;
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount = this.cartCountSubject.asObservable();

  public getCart(): Observable<IUserCart[]> {
    const user = this.localUserService.getLocalUser();

    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }

    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      switchMap((cartItems) => {
        if (!cartItems.length) {
          return of([]);
        }

        const requests = cartItems.map((cartItem) =>
          this.http.get<IRecord>(`${this.recordsApiUrl}/${cartItem.recordId}`).pipe(
            map((record) => ({
              id: cartItem.id!,
              userId: cartItem.userId,
              recordId: cartItem.recordId,
              quantity: cartItem.quantity,
              title: record.title,
              artist: record.artist,
              imgSrc: record.imgSrc,
              price: record.price
            }))
          )
        );
        return forkJoin(requests);
      })
    );
  }

  public getUserCart(): Observable<ICartItem[]> {
    const user = this.localUserService.getLocalUser();

    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }
    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`);
  }

  public getQuantity(bookId: string): Observable<ICartItem> {
    const user = this.localUserService.getLocalUser();

    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }

    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      map((carts) => carts.find((cart) => cart.recordId === bookId)),
      switchMap((cartItem) => {
        if (!cartItem) {
          return throwError(() => new Error('Cart item not found'));
        }

        return this.http.get<ICartItem>(`${this.cartApiUrl}/${cartItem.id}`);
      })
    );
  }

  public removeBookQuantity(bookId: string): Observable<ICartItem> {
    const user = this.localUserService.getLocalUser();
    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }
    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      map((carts) => carts.find((cart) => cart.recordId == bookId)),
      switchMap((cartItem) => {
        if (!cartItem) {
          return throwError(() => new Error());
        }
        if (Number(cartItem.quantity) === 1) {
          return throwError(() => new Error('Can Not Remove More Items'));
        }
        return this.http.patch<ICartItem>(`${this.cartApiUrl}/${cartItem.id}`, {
          quantity: Number(cartItem.quantity) - 1
        });
      }),
      tap(() => {
        this.updateCartCount();
      })
    );
  }

  public addBookQuantity(bookId: string): Observable<ICartItem> {
    const user = this.localUserService.getLocalUser();

    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }

    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      map((carts) => carts.find((cart) => cart.recordId == bookId)),
      switchMap((cartItem) => {
        if (!cartItem) {
          return throwError(() => new Error('Cart item not found'));
        }

        return this.http.patch<ICartItem>(`${this.cartApiUrl}/${cartItem.id}`, {
          quantity: Number(cartItem.quantity) + 1
        });
      }),
      tap(() => {
        this.updateCartCount();
      })
    );
  }

  public deleteCard(cardId: string): Observable<ICartItem> {
    const user = this.localUserService.getLocalUser();
    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }
    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      map((records) => records.find((record) => record.recordId === cardId)),
      switchMap((item) => {
        if (!item) {
          return throwError(() => new Error());
        }
        return this.http.delete<ICartItem>(`${this.cartApiUrl}/${item.id}`);
      }),
      tap(() => {
        this.updateCartCount();
      })
    );
  }

  public updateCartCount(): void {
    this.getUserCart().subscribe({
      next: (items) => {
        this.cartCountSubject.next(items.length);
      }
    });
  }

  public clearCart(): Observable<void> {
    const user = this.localUserService.getLocalUser();

    if (!user) {
      return throwError(() => new Error(addToCartConstants.UserNotFound));
    }

    return this.http.get<ICartItem[]>(`${this.cartApiUrl}?userId=${user.id}`).pipe(
      switchMap((items) => {
        if (!items.length) {
          return of(void 0);
        }

        const deleteRequests = items.map((item) =>
          this.http.delete(`${this.cartApiUrl}/${item.id}`)
        );

        return forkJoin(deleteRequests).pipe(map(() => void 0));
      }),
      tap(() => {
        this.cartCountSubject.next(0);
      })
    );
  }
}
