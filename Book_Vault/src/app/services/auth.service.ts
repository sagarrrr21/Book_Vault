import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, startWith, switchMap } from 'rxjs';
import { IUser } from '../models/user';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { ERole } from '../enum/role';
import { LocalstorageService } from './localstorage.service';
import { CryptoService } from '../shared/utils/crypto.service';
import { loginConstants } from '../constants/login.constant';
import { IRecord } from '../models/record';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usersApiUrl = environment.usersApiUrl;
  private http = inject(HttpClient);
  private router = inject(Router);
  private localStorageSrv = inject(LocalstorageService);
  private cryptoSrv = inject(CryptoService);
  private recordsApiUrl = environment.recordsApiUrl;

  public isAdmin(): boolean {
    const user = this.localStorageSrv.getLocalUser();
    return user?.role === ERole.Admin;
  }

  public isSubAdmin(): boolean {
    const user = this.localStorageSrv.getLocalUser();
    return user?.role === ERole.SubAdmin;
  }

  public isLoggedIn(): boolean {
    return !!localStorage.getItem('user');
  }

  public checkUserExists(email: string): Observable<boolean> {
    return this.http
      .get<IUser[]>(`${this.usersApiUrl}?email=${email}`)
      .pipe(map((users) => users.length > 0));
  }

  public checkPasswordExists(email: string, password: string): Observable<boolean> {
    return this.http
      .get<
        IUser[]
      >(`${this.usersApiUrl}?email=${email}&password=${this.cryptoSrv.Decrypt(password)}`)
      .pipe(
        map((users) => {
          return users.length > 0;
        })
      );
  }

  public logout(): void {
    this.updateBookMark().subscribe({
      next: () => {}
    });
    this.localStorageSrv.clearUser();
    this.router.navigate(['login']);
  }

  public login(email: string, password: string): Observable<IUser[]> {
    return this.http.get<IUser[]>(this.usersApiUrl).pipe(
      map((users) => {
        const matchedUsers = users.filter((user) => {
          return (
            user.email.trim() === email.trim() &&
            this.cryptoSrv.Decrypt(user.password) === password.trim()
          );
        });
        if (matchedUsers.length > 0) {
          this.localStorageSrv.setUser(matchedUsers[0]);
        }
        return matchedUsers;
      })
    );
  }

  public updatePassword(email: string, newPassword: string): Observable<IUser> {
    return this.http.get<IUser[]>(`${this.usersApiUrl}?email=${email}`).pipe(
      map((users) => users[0]),
      switchMap((user) => {
        if (!user) {
          throw new Error(loginConstants.UserNotFound);
        }

        return this.http.patch<IUser>(`${this.usersApiUrl}/${user.id}`, {
          password: this.cryptoSrv.Encrypt(newPassword)
        });
      })
    );
  }

  public updateBookMark(): Observable<IRecord[]> {
    return this.http.get<IRecord[]>(this.recordsApiUrl).pipe(
      switchMap((records) => {
        const requests = records.map((record) =>
          this.http.patch<IRecord>(`${this.recordsApiUrl}/${record.id}`, { bookmark: false })
        );

        return forkJoin(requests);
      })
    );
  }

  public register(user: IUser, selectedRole: string): Observable<IUser> {
    const currentUser = {
      ...user,
      password: this.cryptoSrv.Encrypt(user.password),
      role: selectedRole
    };

    return this.http.post<IUser>(this.usersApiUrl, currentUser);
  }
}
