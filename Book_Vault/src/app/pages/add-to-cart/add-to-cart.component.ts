import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { IRecord } from '../../models/record';
import { FormBuilder, FormsModule, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DialogService } from '../../services/dialog.service';
import { AddToCartService } from '../../services/add-to-cart.service';
import { ThemeService } from '../../services/theme.service';
import { addToCartConstants } from '../../constants/addToCart.constants';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { LocalstorageService } from '../../services/localstorage.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, map, Observable } from 'rxjs';
import { ICartItem, IUserCart } from '../../models/cart';
import { StatusService } from '../../services/status.service';
import { EStatus } from '../../enum/status';
import { MatStepperModule } from '@angular/material/stepper';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { IPayment } from '../../models/payment';
import { EPaymentMethod } from '../../enum/paymentMethod';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-addtocart-component',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatListModule,
    MatChipsModule,
    MatIconModule,
    ScrollingModule,
    MatStepperModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatCardModule,
    MatCheckboxModule,
    MatRadioModule
  ],
  templateUrl: 'add-to-cart.component.html',
  styleUrl: 'add-to-cart.component.css'
})
export class AddtocartComponent implements OnInit {
  private snackbar = inject(SnackbarService);
  private themeSrv = inject(ThemeService);
  private dialogservice = inject(DialogService);
  private addToCartSrv = inject(AddToCartService);
  private destroyRef = inject(DestroyRef);
  private bookStatusSrv = inject(StatusService);
  private paymentOptions = Object.values(EPaymentMethod);
  public paymentOption = this.paymentOptions;
  total = signal<number>(0);
  carts = signal<IUserCart[]>([]);
  invoiceItems = signal<IUserCart[]>([]);
  invoiceTotal = signal<number>(0);
  backgroundColor = signal<string>('');

  private formBuilder = inject(FormBuilder);

  PersonalDetailForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(50)]]
  });

  PaymentTypeForm = this.formBuilder.nonNullable.group({
    paymentMethod: ['', Validators.required]
  });

  CartDetailForm = this.formBuilder.nonNullable.group({
    cardNo: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
    cardName: ['', [Validators.required, Validators.minLength(3)]],
    cvv: ['', [Validators.required, Validators.pattern('^[0-9]{3}$')]]
  });

  cardPaymentType = false;
  showMakePaymentStepper = false;
  islinear = false;
  showInvoiceButton = false;

  constructor() {
    this.getBackGroundColor();
  }

  ngOnInit(): void {
    this.getThemes();
    this.getCart();
    this.getTotal();
  }

  private getBackGroundColor(): void {
    this.themeSrv.backgroundColor.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.backgroundColor.set(data);
      }
    });
  }

  private getCart(): void {
    this.addToCartSrv
      .getCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        const mergedData = data.reduce((acc: IUserCart[], item) => {
          const existedItem = acc.find((cartItem) => cartItem.recordId === item.recordId);

          if (existedItem) {
            existedItem.quantity += item.quantity;
          } else {
            acc.push({ ...item });
          }

          return acc;
        }, []);

        this.carts.set(mergedData);

        const curSum = this.carts().reduce(
          (sum, item) => sum + Number(item.price) * item.quantity,
          0
        );

        this.total.set(curSum);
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

  public deleteCard(recordId: string): void {
    this.dialogservice
      .open({ title: addToCartConstants.AreYouSureYouWantToDeleteThisCard, message: '' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        if (!response) {
          return;
        }
        this.bookStatusSrv.setStatus(recordId, EStatus.Available).subscribe({ next: () => {} });
        this.addToCartSrv
          .deleteCard(recordId)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.snackbar.success(addToCartConstants.CardDeletedSuccessfully);
              this.getCart();
            },
            error: () => {
              this.snackbar.error(addToCartConstants.CardNotFound);
            }
          });
      });
  }

  public addBookQuantity(bookId: string): void {
    this.addToCartSrv.addBookQuantity(bookId).subscribe({
      next: () => {
        this.getCart();
      }
    });
  }

  public removeBookQuantity(bookId: string): void {
    this.addToCartSrv.removeBookQuantity(bookId).subscribe({
      next: () => {
        this.getCart();
      },
      error: (err) => {
        this.snackbar.error(err.message);
      }
    });
  }
  public getTotal(): void {
    const total = this.carts().reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    this.total.set(total);
  }

  private resetforms(): void {
    this.PersonalDetailForm.reset();
    this.PaymentTypeForm.reset();
    this.CartDetailForm.reset();
  }

  public toggleMakePaymentPopup(): void {
    if (this.total() === 0) {
      this.snackbar.success(addToCartConstants.PleaseAddSomeProductFirst);
      return;
    }
    this.showMakePaymentStepper = !this.showMakePaymentStepper;
  }

  showRadio(): void {
    this.cardPaymentType =
      this.PaymentTypeForm.get(addToCartConstants.PaymentMethod)?.value === addToCartConstants.Card;
  }

  public makePayment(): void {
    if (this.PersonalDetailForm.invalid || this.PaymentTypeForm.invalid) {
      return;
    }

    if (
      this.PaymentTypeForm.value.paymentMethod === addToCartConstants.Card &&
      this.CartDetailForm.invalid
    ) {
      return;
    }

    this.invoiceItems.set([...this.carts()]);
    this.invoiceTotal.set(this.total());

    const statuss = this.carts().map((item) =>
      this.bookStatusSrv.setStatus(item.recordId, EStatus.Owned)
    );

    forkJoin(statuss).subscribe({
      next: () => {
        this.addToCartSrv.clearCart().subscribe({
          next: () => {
            this.carts.set([]);
            this.total.set(0);
            this.snackbar.success(addToCartConstants.PaymentSuccessful);
          }
        });
      }
    });

    this.showInvoiceButton = true;
    this.toggleMakePaymentPopup();
  }

  public downloadInvoice(): void {
    const doc = new jsPDF();

    const customer = this.PersonalDetailForm.getRawValue();
    const paymentMethod = this.PaymentTypeForm.getRawValue()?.paymentMethod;

    const cartItems = this.invoiceItems();

    let y = 20;

    doc.setFontSize(20);
    doc.text(addToCartConstants.Invoice, 20, y);

    y += 15;

    doc.setFontSize(12);

    doc.text(`Name: ${customer.name || ''}`, 20, y);

    y += 10;
    doc.text(`Email: ${customer.email || ''}`, 20, y);

    y += 10;
    doc.text(`Phone: ${customer.phoneNumber || ''}`, 20, y);

    y += 10;
    doc.text(`Address: ${customer.address || ''}`, 20, y);

    y += 20;

    doc.text('Items:', 20, y);

    if (cartItems.length === 0) {
      y += 10;
      doc.text(addToCartConstants.NoItemsFound, 20, y);
    } else {
      cartItems.forEach((item, index) => {
        y += 10;
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        const itemTotal = quantity * price;
        console.log('sdfsdjfsdfsd', itemTotal);
        doc.text(`${index + 1}. ${item.title} | Qty: ${quantity} | $${itemTotal}`, 20, y);
      });
    }

    y += 20;

    const subtotal = Number(this.invoiceTotal()) || 0;
    const finalTotal = paymentMethod === 'cod' ? subtotal + 50 : subtotal;
    console.log('finallltotal : ', finalTotal);

    doc.text(`Total: $${finalTotal}`, 20, y);
    y += 10;

    doc.text(`Payment Type: ${(paymentMethod || '').toUpperCase()}`, 20, y);
    y += 20;

    doc.text(addToCartConstants.ThankYou, 20, y);
    doc.save('invoice.pdf');
  }
}
