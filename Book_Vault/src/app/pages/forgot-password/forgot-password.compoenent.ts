import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { loginConstants } from '../../constants/login.constant';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-forgotpassword-compoenent',
  imports: [FormsModule, CommonModule],
  templateUrl: './forgot-password.compoenent.html',
  styleUrl: './forgot-password.compoenent.css'
})
export class ForgotpasswordCompoenent {
  private snackbar = inject(SnackbarService);
  private router = inject(Router);
  private authservice = inject(AuthService);
  private destroyRef = inject(DestroyRef);

  email!: string;
  isEmailExist!: boolean;
  newPassword!: string;
  confirmPassword!: string;
  passwordExists!: boolean;

  public navigateToLoginComponent(): void {
    this.router.navigate([loginConstants.Login]);
  }

  public isUserExist(): void {
    this.authservice
      .checkUserExists(this.email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((exists) => {
        this.isEmailExist = exists;
        if (!this.email) {
          this.snackbar.error(loginConstants.EnterTheEmail);
          return;
        }

        if (!exists) {
          this.snackbar.error(loginConstants.UserNotFound);
          return;
        }
        this.router.navigate([loginConstants.Password], {
          state: { email: this.email }
        });
      });
  }
}
