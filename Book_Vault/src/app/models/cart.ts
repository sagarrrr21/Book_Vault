export interface ICartItem {
  id?: string;
  userId: string;
  recordId: string;
  quantity: number;
}

export interface IUserCart {
  id: string;
  userId: string;
  recordId: string;
  quantity: number;
  title: string;
  artist: string;
  imgSrc: string;
  price: string;
}
