import { afterNextRender, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { IRecord, ISaveRecord } from '../../models/record';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { collectionConstants } from '../../constants/collections.constant';
import { DialogService } from '../../services/dialog.service';
import { AuthService } from '../../services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ThemeService } from '../../services/theme.service';
import { CollectionService } from '../../services/collection.service';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { MatButtonModule } from '@angular/material/button';
import { MatStepperModule } from '@angular/material/stepper';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { EGenre } from '../../enum/genre';
import { ECondition } from '../../enum/condition';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs';
import { StatusService } from '../../services/status.service';
import { EStatus } from '../../enum/status';
import { WishlistService } from '../../services/wishlist.service';
import { IReview } from '../../models/review';

@Component({
  selector: 'app-collections-component',
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatFormFieldModule,
    MatButtonModule,
    MatStepperModule,
    ReactiveFormsModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './collections.component.html',
  styleUrl: './collections.component.css'
})
export class CollectionsComponent implements OnInit {
  private snackbar = inject(SnackbarService);
  private dialogservice = inject(DialogService);
  private authservice = inject(AuthService);
  private collectionSrv = inject(CollectionService);
  private themeSrv = inject(ThemeService);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  myControl = new FormControl<string>('');
  private genreOptions = Object.values(EGenre);
  public genreFilteredOptions = this.genreOptions;
  private conditionOptions = Object.values(ECondition);
  public conditionFilteredOptions = this.conditionOptions;
  private statusSrv = inject(StatusService);
  private wishlistSrv = inject(WishlistService);
  EStatus = EStatus;

  firstFormGroup = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(50)]],
    artist: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(50)]],
    imgSrc: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
    price: ['', [Validators.required, Validators.pattern('^[0-9]*$'), Validators.maxLength(10)]]
  });

  secondFormGroup = this.formBuilder.nonNullable.group({
    genre: ['' as EGenre, Validators.required],
    releaseYear: [new Date(), Validators.required],
    condition: ['' as ECondition, Validators.required],
    contributors: ['', Validators.required]
  });

  thirdFormGroup = this.formBuilder.nonNullable.group({
    summary: ['', [Validators.maxLength(100)]]
  });

  records = signal<IRecord[]>([]);
  backgroundColor = signal<string>('');

  isEditable: boolean = false;
  collectionConstants = collectionConstants;
  selectedRecord?: IRecord;
  recordId: string | null = null;
  showAddForm = false;
  activeContributorId: string | null = null;

  constructor() {
    this.themeSrv.backgroundColor.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.backgroundColor.set(data);
      }
    });
  }

  ngOnInit(): void {
    this.InitializedRecords();
    this.getThemes();
  }

  private InitializedRecords(): void {
    this.collectionSrv
      .getRecords()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.records.set(data);
          this.statusSrv.getStatus().subscribe((items) => {
            this.records().map((record) => {
              const matchedItem = items.find((item) => item.recordId === record.id);

              if (matchedItem) {
                record.status = matchedItem.status;
                record.bookmark = matchedItem.status === EStatus.Wishlist ? true : false;
              }
            });
            this.records.set([...this.records()]);
          });
        },
        error: () => {
          this.snackbar.error(collectionConstants.FailedToLoadRecords);
        }
      });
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

  public closeContributors(): void {
    this.activeContributorId = null;
  }

  public toggleContributors(id: string): void {
    this.activeContributorId = this.activeContributorId === id ? null : id;
  }

  public isAdmin(): boolean {
    return this.authservice.isAdmin();
  }

  public isSubAdmin(): boolean {
    return this.authservice.isSubAdmin();
  }

  public addRecord(): void {
    this.dialogservice
      .open({
        title: collectionConstants.AreYouSureYouWantToAddThisBookInCollections,
        message: ''
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (!response) return;

        if (this.firstFormGroup.invalid || this.secondFormGroup.invalid) {
          this.snackbar.error(collectionConstants.PleaseFillInAllRequiredFieldsCorrectly);
          return;
        }

        const newRecords: ISaveRecord = {
          firstForm: this.firstFormGroup.getRawValue(),
          secondForm: this.secondFormGroup.getRawValue(),
          thirdForm: this.thirdFormGroup.getRawValue()
        };

        this.collectionSrv
          .addRecord(newRecords)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.snackbar.success(collectionConstants.CardAddedSuccessfully);
              this.InitializedRecords();
              this.resetFormGroup();
              this.showAddForm = false;
            },
            error: () => {
              this.snackbar.error(collectionConstants.FailedToAddRecord);
            }
          });
      });
  }

  private resetFormGroup(): void {
    this.firstFormGroup.reset();
    this.secondFormGroup.reset();
    this.thirdFormGroup.reset();
  }

  public deleteCard(id: string): void {
    this.dialogservice
      .open({
        title: collectionConstants.AreYouSureYouWantToDeleteThisCard,
        message: ''
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (!response) return;
        this.collectionSrv
          .deleteCard(id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.snackbar.success(collectionConstants.CardDeletedSuccessfully);
              this.InitializedRecords();
            },
            error: () => {
              this.snackbar.error(collectionConstants.FailedToAddToCart);
            }
          });
      });
  }

  public toggleSummary(id: string): void {
    if (this.recordId === id) {
      this.recordId = null;
    } else {
      this.recordId = id;
      this.selectedRecord = this.records().find((record: IRecord) => record.id === id);
    }
  }

  public getStarArray(rating: number): number[] {
    return Array(rating).fill(0);
  }

  public updateSummary(id: string, newSummary: string): void {
    this.collectionSrv
      .updateSummary(newSummary, id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedRecord) => {
          this.records.update((records) =>
            records.map((record) =>
              record.id === id ? { ...record, summary: updatedRecord.summary } : record
            )
          );

          if (this.selectedRecord) {
            this.selectedRecord = {
              ...this.selectedRecord,
              summary: updatedRecord.summary
            };
          }

          this.snackbar.success(collectionConstants.SummaryUpdated);
          this.toggleSummary(id);
        },
        error: () => {
          this.snackbar.error(collectionConstants.FailedToUpdateSummary);
        }
      });
  }

  public updateWishlist(id: string): void {
    const card = this.records().find((record) => record.id === id);

    if (!card) {
      this.snackbar.error(collectionConstants.CardNotFound);
      return;
    }

    this.collectionSrv
      .getUserWishlist()
      .pipe(
        map((collections) => collections.find((collection) => collection.id === id)),
        switchMap((exist) => {
          if (exist) {
            return this.collectionSrv
              .deleteFromWishlist(id)
              .pipe(switchMap(() => this.collectionSrv.updateBookmark(id, false)));
          } else {
            return this.collectionSrv
              .addToWishlist(card)
              .pipe(switchMap(() => this.collectionSrv.updateBookmark(id, true)));
          }
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          const message = card.bookmark
            ? collectionConstants.CardRemovedFromCollecton
            : collectionConstants.CardAddedToCollections;
          this.snackbar.success(message);
          this.InitializedRecords();
        },
        error: () => {
          this.snackbar.error(collectionConstants.FailedToAddToWishlist);
        }
      });
  }

  public addToCart(recordId: string): void {
    const card = this.records().find((record: IRecord) => record.id === recordId);
    if (!card) {
      this.snackbar.error(collectionConstants.CardNotFound);
      return;
    }

    const userData = localStorage.getItem(collectionConstants.User);
    if (!userData) {
      this.snackbar.error(collectionConstants.UserNotLoggedIn);
      return;
    }

    this.wishlistSrv.DeleteFromWishlist(recordId).subscribe({
      next: () => {
        this.wishlistSrv.updateBookmark(recordId, false).subscribe({
          next: () => {}
        });
      }
    });

    this.collectionSrv.addToCart(card).subscribe({
      next: () => {
        this.snackbar.success(collectionConstants.AddedToCart);
        this.InitializedRecords();
      },
      error: () => {
        this.snackbar.error(collectionConstants.FailedToAddToCart);
      }
    });
  }

  public toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
  }

  public addReview(recordId: string, rating: number): void {
    const userData = localStorage.getItem(collectionConstants.User);

    if (!userData) {
      this.snackbar.error(collectionConstants.PleaseLoginfirst);
      return;
    }

    const user = JSON.parse(userData);
    const record = this.records().find((r) => r.id === recordId);

    if (!record) {
      return;
    }
    if (!record.reviews) {
      record.reviews = [];
    }

    const existingReview = record.reviews.find((review) => review.userId === user.id);

    if (existingReview) {
      existingReview.rating = rating;
    } else {
      record.reviews.push({
        userId: user.id,
        rating,
        comment: ''
      });
    }

    this.collectionSrv.updateReviews(recordId, record.reviews).subscribe({
      next: () => {
        this.records.set([...this.records()]);
        this.snackbar.success(collectionConstants.ReviewAdded);
      },
      error: () => {
        this.snackbar.error(collectionConstants.FailedToAddReview);
      }
    });
  }

  public getAverageRating(reviews: IReview[]): number {
    if (!reviews || reviews.length === 0) {
      return 0;
    }

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return Math.round(total / reviews.length);
  }
}
