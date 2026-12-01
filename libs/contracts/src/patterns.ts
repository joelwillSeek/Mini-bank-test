/** Message patterns: the "address" of each handler. Shared so typos cannot happen. */
export const AUTH = {
  REGISTER: { cmd: 'auth.register' },
  LOGIN: { cmd: 'auth.login' },
  VERIFY: { cmd: 'auth.verify' },
} as const;

export const ACCOUNT = {
  CREATE_CUSTOMER: { cmd: 'customer.create' },
  CREATE: { cmd: 'account.create' },
  GET: { cmd: 'account.get' },
  LIST: { cmd: 'account.list' },
  BALANCE: { cmd: 'account.balance' },
  DEPOSIT: { cmd: 'account.deposit' },
  WITHDRAW: { cmd: 'account.withdraw' },
} as const;

export const TRANSACTION = {
  TRANSFER: { cmd: 'transaction.transfer' },
  GET: { cmd: 'transaction.get' },
  LIST: { cmd: 'transaction.list' },
} as const;

export const NOTIFICATIONS_QUEUE = 'notifications';
