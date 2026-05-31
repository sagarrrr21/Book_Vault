import { StreamingResourceOptions } from '@angular/core';

export interface IEnvironment {
  production: boolean;
  usersApiUrl: string;
  recordsApiUrl: string;
  themeApiUrl: string;
  wishlistApiUrl: string;
  cartApiUrl: string;
  statusApiUrl: string;
  secretKey: string;
}
