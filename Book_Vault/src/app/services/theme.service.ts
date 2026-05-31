import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ITheme } from '../models/theme';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { LocalstorageService } from './localstorage.service';
import { IUser } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private http = inject(HttpClient);
  private usersApiUrl = environment.usersApiUrl;
  private themeApiUrl = environment.themeApiUrl;
  private localStorageSrv = inject(LocalstorageService);
  private backgroundColorSubject = new BehaviorSubject<string>('');
  backgroundColor = this.backgroundColorSubject.asObservable();

  changeTheme(theme: string) {
    this.backgroundColorSubject.next(theme);
  }

  public getThemes(): Observable<ITheme[]> {
    return this.http.get<ITheme[]>(`${this.themeApiUrl}`);
  }

  public setUserTheme(theme: ITheme): Observable<IUser> {
    const user = this.localStorageSrv.getLocalUser();
    return this.http.patch<IUser>(`${this.usersApiUrl}/${user?.id}`, {
      navColor: theme.navColor,
      backgroundColor: theme.backgroundColor
    });
  }

  public getCurrentTheme(): Observable<IUser> {
    const user = this.localStorageSrv.getLocalUser();
    return this.http.get<IUser>(`${this.usersApiUrl}/${user?.id}`);
  }

  public getThemeWithId(id: string): Observable<ITheme> {
    return this.http.get<ITheme>(`${this.themeApiUrl}/${id}`);
  }

  public getActiveColor(): Observable<IUser> {
    const user = this.localStorageSrv.getLocalUser();
    return this.http.get<IUser>(`${this.usersApiUrl}/${user?.id}`);
  }
}
