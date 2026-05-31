import {
  Component,
  inject,
  signal,
  OnInit,
  effect,
  DestroyRef,
  afterNextRender
} from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { ITheme } from '../../models/theme';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ThemeService } from '../../services/theme.service';
import { navbarConstants } from '../../constants/navbar.constants';
import { DialogService } from '../../services/dialog.service';
import { MatButtonModule } from '@angular/material/button';
import { SnackbarService } from '../utils/snackbar.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { AddToCartService } from '../../services/add-to-cart.service';
@Component({
  selector: 'app-navbar-component',
  imports: [
    MatToolbarModule,
    RouterLink,
    MatMenuModule,
    MatIconModule,
    MatDividerModule,
    RouterModule,
    CommonModule,
    MatFormFieldModule,
    MatButtonModule,
    MatBadgeModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  private router = inject(Router);
  private authSrv = inject(AuthService);
  private dialogBarSrv = inject(DialogService);
  private themeSrv = inject(ThemeService);
  private snackBar = inject(SnackbarService);
  private destroyRef = inject(DestroyRef);
  private addtoCartSrv = inject(AddToCartService);

  selectedColor!: string;
  color = signal<string>('');
  username = signal<string>('');
  themes = signal<ITheme[]>([]);

  constructor() {
    const stored = localStorage.getItem(navbarConstants.User);
    if (stored) this.username.set(JSON.parse(stored).name);
  }

  cartTotal = signal<number>(0);

  ngOnInit(): void {
    this.setNavColor();
    this.setTheme();
    this.setCartTotal();
  }

  private setTheme(): void {
    this.themeSrv
      .getThemes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (theme: ITheme[]) => {
          this.themes.set(theme);
        }
      });
  }

  private setNavColor(): void {
    this.themeSrv
      .getActiveColor()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.color.set(response.navColor);
        }
      });
  }

  public isLogin(): boolean {
    return !!localStorage.getItem(navbarConstants.User);
  }

  public isAdmin(): boolean {
    return this.authSrv.isAdmin();
  }

  public isSubAdmin(): Boolean {
    return this.authSrv.isSubAdmin();
  }

  public logout(): void {
    this.dialogBarSrv
      .open({ title: navbarConstants.Logout, message: '' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (response) {
          this.authSrv.logout();
        }
      });
  }

  public navigateToComponent(): void {
    if (this.isAdmin()) {
      this.router.navigate([navbarConstants.Dashboard]);
      return;
    }
    this.router.navigate([navbarConstants.Collections]);
  }

  public setCartTotal(): void {
    this.addtoCartSrv.cartCount.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (count) => {
        this.cartTotal.set(count);
      }
    });

    this.addtoCartSrv.updateCartCount();
  }

  public changeTheme(id: string): void {
    this.themeSrv
      .getThemeWithId(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (theme: ITheme) => {
          this.themeSrv
            .setUserTheme(theme)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.color.set(theme.navColor);
                this.selectedColor = theme.name;
                this.themeSrv.changeTheme(theme.backgroundColor);
                this.snackBar.success(navbarConstants.ThemeChangedSuccessfully);
              },
              error: () => {
                this.snackBar.error(navbarConstants.SomeThingWentWrong);
              }
            });
        }
      });
  }
}
