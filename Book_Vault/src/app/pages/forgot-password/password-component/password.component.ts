import { Component, DestroyRef, inject, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { loginConstants } from '../../../constants/login.constant';
import { SnackbarService } from '../../../shared/utils/snackbar.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-password-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './password.component.html',
  styleUrls: ['./password.component.css']
})
export class PasswordComponent {
  @Input() email!: string;
  private router = inject(Router);
  private authservice = inject(AuthService);
  newPassword: string = '';
  confirmPassword: string = '';
  private snackbar = inject(SnackbarService);
  private destroyRef = inject(DestroyRef);

  constructor() {
    const navigation = this.router.currentNavigation();
    this.email = navigation?.extras?.state?.[loginConstants.Email] || '';
  }

  navigateToForgotPasswordComponent() {
    this.router.navigate([loginConstants.ForgotPassword]);
  }

  onSubmit() {
    if (!this.newPassword) {
      this.snackbar.error(loginConstants.PleaseEnterThePassword);
      return;
    }
    if (!this.confirmPassword) {
      this.snackbar.error(loginConstants.PleaseEnterTheConfirmPassword);
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.snackbar.error(loginConstants.PasswordsDoNotMatch);
      return;
    }
    this.authservice
      .checkPasswordExists(this.email, this.newPassword)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((exists) => {
        if (exists) {
          this.snackbar.error(loginConstants.NewPasswordCannotBeTheSameasOldPassword);
          return;
        }
        if (!exists) {
          this.authservice
            .updatePassword(this.email, this.newPassword)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.snackbar.success(loginConstants.PasswordUpdatedSuccessfully);
                this.router.navigate([loginConstants.Login]);
              },
              error: () => {
                this.snackbar.error(loginConstants.SomethingWentWrong);
              }
            });
          this.snackbar.success(loginConstants.PasswordUpdatedSuccessfully);
        }
      });
  }
}
