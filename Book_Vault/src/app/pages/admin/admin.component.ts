import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../../services/auth.service';
import { adminConstants } from '../../constants/admin.constants';
import { SnackbarService } from '../../shared/utils/snackbar.service';

@Component({
  selector: 'app-admin-component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent {
  private router = inject(Router);
  private authService = inject(AuthService);
  private snackbar = inject(SnackbarService);
  private destroyRef = inject(DestroyRef);
  private formBuilder = inject(FormBuilder);

  adminForm: FormGroup = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email, Validators.minLength(6)]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  public ForgetPassword(): void {
    this.router.navigate([adminConstants.ForgotPassword]);
  }

  public backToLogin(): void {
    this.router.navigate([adminConstants.Login]);
  }

  public login(): void {
    if (this.adminForm.invalid) {
      this.adminForm.markAllAsTouched();
      this.snackbar.error(adminConstants.InvalidCredentials);
      return;
    }

    const { email, password } = this.adminForm.value;

    this.authService
      .login(email, password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          if (res.length === 0) {
            this.snackbar.error(adminConstants.InvalidCredentials);
            return;
          }

          this.router.navigate([adminConstants.Admin]);
        },
        error: () => {
          this.snackbar.error(adminConstants.SomethingWentWrong);
        }
      });
  }

  get emailRef() {
    return this.adminForm.get('email');
  }

  get passwordRef() {
    return this.adminForm.get('password');
  }
}
