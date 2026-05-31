import { EStatus } from '../enum/status';

export interface IStatus {
  id: string;
  recordId: string;
  userId: string;
  status: EStatus;
}
