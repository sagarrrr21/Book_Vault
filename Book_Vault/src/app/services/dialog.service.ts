import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../shared/dialog/dialog.component';
import { Observable } from 'rxjs';
import { IDialog } from '../models/dialog';

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  private dialog = inject(MatDialog);

  public open(data: IDialog): Observable<boolean> {
    const dialogRef = this.dialog.open(DialogComponent, {
      width: '350px',
      data
    });

    return dialogRef.afterClosed();
  }
}
