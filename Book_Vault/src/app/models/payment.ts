export interface IPayment {
  firstForm: PersonalDetailForm;
  secondForm: PaymentTypeForm;
  thirdForm?: CartDetailForm;
}

interface PersonalDetailForm {
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
}

interface PaymentTypeForm {
  paymentMethod: string;
}

interface CartDetailForm {
  cardNo: string;
  cardName: string;
  cvv: string;
}
