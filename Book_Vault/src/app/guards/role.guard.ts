import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';
import { loginConstants } from '../constants/login.constant';
import { SnackbarService } from '../shared/utils/snackbar.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const snackbar = inject(SnackbarService);

  if (auth.isLoggedIn() && (auth.isAdmin() || auth.isSubAdmin())) {
    return true;
  }
  snackbar.error(loginConstants.AccessDeniedAdminOnly);
  router.navigate(['collections']);
  return false;
};
