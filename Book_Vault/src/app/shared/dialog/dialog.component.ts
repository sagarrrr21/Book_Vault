import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-dialog',
  imports: [MatDialogModule],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.css',
})
export class DialogComponent {
  private matDialogRef = inject(MatDialogRef);
  public data = inject(MAT_DIALOG_DATA);

  public resolveTrue() {
    this.matDialogRef.close(true);
  }

  public resolveFalse() {
    this.matDialogRef.close(false);
  }
}
