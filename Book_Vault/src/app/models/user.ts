import { ERole } from '../enum/role';

export interface IUser {
  id: string;
  name: string;
  email: string;
  password: string;
  navColor: string;
  backgroundColor: string;
  role: ERole;
}
