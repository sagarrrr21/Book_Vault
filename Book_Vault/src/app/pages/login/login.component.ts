import { Component, DestroyRef, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../../services/auth.service';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { loginConstants } from '../../constants/login.constant';
import { ERole } from '../../enum/role';

@Component({
  selector: 'app-login-component',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatIconModule,
    MatFormFieldModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackbar = inject(SnackbarService);
  private destroyRef = inject(DestroyRef);
  private fb = inject(FormBuilder);

  showPassword: boolean = true;

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  public login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.snackbar.error(loginConstants.PleaseEnterRequiredCredentials);
      return;
    }

    const { email, password } = this.loginForm.value;

    this.authService
      .login(email, password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          if (res.length > 0) {
            const user = res[0];

            this.snackbar.openFromComponent(loginConstants.welcomeSnackbarContainer);

            if (user.role === ERole.User) {
              this.router.navigate([loginConstants.Collections]);
            } else {
              this.router.navigate([loginConstants.Dashboard]);
            }
          } else {
            this.snackbar.error(loginConstants.InvalidCredentials);
          }
        },
        error: () => {
          this.snackbar.error(loginConstants.SomethingWentWrong);
        }
      });
  }

  public goToAdminRoute(): void {
    this.router.navigate([loginConstants.AdminLogin]);
  }

  public goToRegister(): void {
    this.router.navigate([loginConstants.Register]);
  }

  public ForgetPassword(): void {
    this.router.navigate([loginConstants.ForgotPassword]);
  }

  get emailRef() {
    return this.loginForm.get(loginConstants.Email);
  }

  get passwordRef() {
    return this.loginForm.get(loginConstants.Password);
  }
}
