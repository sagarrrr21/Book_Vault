import { Injectable } from '@angular/core';
import * as crypto from 'crypto-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private secretKey = environment.secretKey;

  public Encrypt(password: string): string {
    return crypto.AES.encrypt(password, this.secretKey).toString();
  }

  Decrypt(cipher: string): string {
    return crypto.AES.decrypt(cipher, this.secretKey).toString(crypto.enc.Utf8);
  }
}
