import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { IRecord } from '../../models/record';
import { WishlistService } from '../../services/wishlist.service';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ThemeService } from '../../services/theme.service';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { WishlistConstants } from '../../constants/wishlist.constant';
import { LocalstorageService } from '../../services/localstorage.service';
import { MatIconModule } from '@angular/material/icon';
import { EMPTY, switchMap } from 'rxjs';
import { DialogService } from '../../services/dialog.service';
import { StatusService } from '../../services/status.service';
import { EStatus } from '../../enum/status';
import { MatAnchor } from '@angular/material/button';
import { IReview } from '../../models/review';

@Component({
  selector: 'WishlistComponent',
  imports: [CommonModule, MatIconModule, MatAnchor],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit {
  private wishlistSrv = inject(WishlistService);
  private themeSrv = inject(ThemeService);
  private destroyRef = inject(DestroyRef);
  private snackbar = inject(SnackbarService);
  private localStorageSrv = inject(LocalstorageService);
  private dialogSrv = inject(DialogService);
  private bookStatusSrv = inject(StatusService);
  records = signal<IRecord[]>([]);
  backgroundColor = signal<string>('');
  summary = signal<string>('');
  selectedSummaryId = signal<string | null>(null);
  isToggleSummary = false;

  ngOnInit(): void {
    this.getRecords();
    this.getThemes();
  }

  private getThemes(): void {
    this.themeSrv
      .getCurrentTheme()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (theme) => {
          this.backgroundColor.set(theme.backgroundColor);
        }
      });
  }

  private getRecords(): void {
    this.wishlistSrv.getUserWishlistRecords().subscribe({
      next: (userCollections) => {
        this.records.set(userCollections);
      }
    });
  }

  public deleteFromWishlist(recordId: string): void {
    this.dialogSrv
      .open({
        title: WishlistConstants.AreYouSureYouWantToDeleteThisCard,
        message: ''
      })
      .subscribe((response) => {
        if (!response) return;
        this.bookStatusSrv.setStatus(recordId, EStatus.Available).subscribe({ next: () => {} });
        this.wishlistSrv.DeleteFromWishlist(recordId).subscribe({
          next: () => {
            this.wishlistSrv.updateBookmark(recordId, false).subscribe({
              next: () => {
                this.snackbar.success(WishlistConstants.CardDeletedFromWishlist);
              }
            });
            this.getRecords();
          }
        });
      });
  }

  public addToCart(id: string): void {
    const card = this.records().find((record: IRecord) => record.id === id);
    if (!card) {
      this.snackbar.error(WishlistConstants.CardNotFound);
      return;
    }

    const localUser = this.localStorageSrv.getLocalUser();
    if (!localUser) {
      this.snackbar.error(WishlistConstants.UserNotLoggedIn);
      return;
    }

    this.wishlistSrv
      .isBookExist(card.id)
      .pipe(
        switchMap((exists) => {
          if (exists) {
            this.snackbar.error(WishlistConstants.ItemAlreadyInCart);
            return EMPTY;
          }
          return this.wishlistSrv.addToCart(card);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.snackbar.success(WishlistConstants.AddedToCart);
        },
        error: () => {
          this.snackbar.error(WishlistConstants.FailedToAddToCart);
        }
      });
  }

  public toggleSummary(recordId: string): void {
    const currentRecord = this.records().find((record) => record.id === recordId);

    if (!currentRecord) {
      this.summary.set(WishlistConstants.SummaryNotAvailable);
      return;
    }

    if (this.selectedSummaryId() === recordId) {
      this.selectedSummaryId.set(null);
      return;
    }

    this.summary.set(currentRecord.summary);
    this.selectedSummaryId.set(recordId);
  }

  public getAverageRating(reviews: IReview[]): number {
    if (!reviews || reviews.length === 0) {
      return 0;
    }

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return Math.round(total / reviews.length);
  }
}
