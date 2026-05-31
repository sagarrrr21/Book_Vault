import { IEnvironment } from '../app/models/environment';

export const environment: IEnvironment = {
  production: false,
  usersApiUrl: 'http://localhost:4000/users',
  recordsApiUrl: 'http://localhost:4000/records',
  themeApiUrl: 'http://localhost:4000/themes',
  wishlistApiUrl: 'http://localhost:4000/wishlist',
  cartApiUrl: 'http://localhost:4000/carts',
  statusApiUrl: 'http://localhost:4000/bookStatus',
  secretKey: '123456'
};
