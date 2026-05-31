import { inject, Injectable } from '@angular/core';
import { SnackbarService } from '../shared/utils/snackbar.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { IUser } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class LocalstorageService {
  snackbar = inject(SnackbarService);
  private subject = new BehaviorSubject<IUser | null>(this.getUserFromStorage());
  user: Observable<IUser | null> = this.subject.asObservable();

  private getUserFromStorage(): IUser | null {
    const localUser = localStorage.getItem('user');
    return localUser ? JSON.parse(localUser) : null;
  }

  public getLocalUser(): IUser | null {
    return this.subject.value;
  }

  public setUser(user: IUser): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.subject.next(user);
  }

  public clearUser(): void {
    localStorage.removeItem('user');
    this.subject.next(null);
  }

  getCurrentUser(): Observable<IUser | null> {
    return this.user;
  }
}
