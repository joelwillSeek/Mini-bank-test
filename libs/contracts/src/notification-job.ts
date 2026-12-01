/** Shape of a job on the notifications queue. */
export interface TransferNotificationJob {
  transactionId: string;
  from: string;
  to: string;
  amount: number;
}
