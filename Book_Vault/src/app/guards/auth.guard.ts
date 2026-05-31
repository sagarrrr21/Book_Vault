import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { loginConstants } from '../constants/login.constant';
import { SnackbarService } from '../shared/utils/snackbar.service';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const snackbar = inject(SnackbarService);

  if (auth.isLoggedIn()) {
    return true;
  }

  snackbar.error(loginConstants.PleaseLoginFirst);
  router.navigate(['login']);
  return false;
};
