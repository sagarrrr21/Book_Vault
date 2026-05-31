import { Component, DestroyRef, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { IUser } from '../../models/user';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, Validators, ReactiveFormsModule } from '@angular/forms';
import { IRecord } from '../../models/record';
import { ERole } from '../../enum/role';
import { registerConstants } from '../../constants/resgister.constants';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';

@Component({
  selector: 'app-register-component',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatRadioGroup, MatRadioButton],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackbar = inject(SnackbarService);
  private destroyRef = inject(DestroyRef);
  private formBuilder = inject(FormBuilder);

  RoleTypeForm = this.formBuilder.nonNullable.group({
    role: ['', Validators.required]
  });

  userData: IUser = {
    id: '',
    name: '',
    email: '',
    password: '',
    navColor: '',
    backgroundColor: '',
    role: ERole.User
  };

  public register(): void {
    this.authService
      .checkUserExists(this.userData.email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (exist) => {
          if (exist) {
            this.snackbar.error(registerConstants.UserAlreadyExists);
            return;
          }

          const selectedRole = this.RoleTypeForm.getRawValue()?.role;

          this.authService
            .register(this.userData, selectedRole)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.snackbar.success(registerConstants.RegistrationSuccessful);
                this.router.navigate([registerConstants.Login]);
              },
              error: () => {
                this.snackbar.error(registerConstants.RegistrationFailed);
              }
            });
        }
      });
  }

  public goToLogin(): void {
    this.router.navigate([registerConstants.Login]);
  }
}
