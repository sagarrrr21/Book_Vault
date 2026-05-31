import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WelcomeSnackbar } from '../welcome/welcome.snackbar';

@Injectable({
  providedIn: 'root'
})
export class SnackbarService {
  private snackbar = inject(MatSnackBar);

  private show(message: string, panel: string): void {
    this.snackbar.open(message, 'close', {
      duration: 1000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: [panel]
    });
  }

  public openFromComponent(panel: string) {
    this.snackbar.openFromComponent(WelcomeSnackbar, {
      duration: 500,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: [panel]
    });
  }

  public success(message: string): void {
    this.show(message, 'success-snackbar');
  }
  public error(message: string): void {
    this.show(message, 'error-snackbar');
  }
}
