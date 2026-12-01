# Mini-bank-test

A learning project for microservices using NestJS. The goal is to understand how independent services cooperate, and what breaks when they fail.

## What are we building?

A customer makes this request:

> Transfer 500 birr from my account to another customer's account.

The system must:

1. Verify the sender's account.
2. Check that they have enough money.
3. Deduct 500 birr from the sender.
4. Add 500 birr to the recipient.
5. Record the transaction.
6. Send a notification to both customers.

## Services

| Service | Responsibility | Port |
|---|---|---|
| API Gateway | Entry point for Swagger and API requests | 3000 |
| Account Service | Customers, accounts, balances | 3001 |
| Transaction Service | Transfers and transaction records | 3002 |
| Notification Service | SMS/email notifications | 3003 |
| Authentication Service | Login and access tokens | 3004 |

Infrastructure:

- PostgreSQL: separate database per service.
- Redis: message queue infrastructure (optional at first).
- Docker Compose: run everything locally.

## Transfer flow

Example: Alice has 1,000 ETB, Bob has 200 ETB. Alice transfers 500 ETB to Bob.

1. Alice sends `POST /transactions/transfer` with `{ "from": "alice", "to": "bob", "amount": 500 }`.
2. Transaction Service receives the request and coordinates the transfer.
3. Account Service checks Alice's balance and performs the debit and credit.
4. Transaction Service records the successful transaction.
5. Notification Service notifies Alice and Bob asynchronously.

Result: Alice 500 ETB (was 1,000), Bob 700 ETB (was 200).

## Tech stack

| Component | Technology |
|---|---|
| Language | TypeScript |
| Framework | NestJS |
| API communication | REST initially |
| RPC experiment | gRPC later |
| Database | PostgreSQL |
| ORM | Prisma |
| Async communication | Redis / BullMQ |
| Containerization | Docker Compose |
| API testing | Swagger |

Monorepo layout:

```
minibank/
├── apps/
│   ├── api-gateway/
│   ├── account-service/
│   ├── transaction-service/
│   ├── notification-service/
│   └── auth-service/
├── libs/
│   └── contracts/        # shared DTOs
└── docker-compose.yml
```

## Build order

1. Nest monorepo: `nest new minibank`, then `nest g app` for each service. Shared `libs/contracts` for DTOs.
2. Docker Compose with Postgres, one database per service.
3. Account Service: create account, get balance, debit, credit (Prisma).
4. Transaction Service: transfer calls Account Service over REST, records the result.
5. Notification Service via Redis/BullMQ, async.
6. Auth Service plus API Gateway with Swagger.
7. Failure experiments, then gRPC, then Saga.

Start small: steps 1 to 3 first, get one working call between two services.

## What we will learn (failure experiments)

- Stop Account Service. What happens when someone tries to transfer money?
- Stop Notification Service. Does the transfer still succeed?
- Send two transfers simultaneously. Can the account go negative?
- Restart a failed service. Does it recover?
- Run two instances of Transaction Service. How do they avoid processing the same job twice?
- Change Account Service from REST to gRPC. What changes?

## Design note

Money transfers need transactional consistency. Multiple independent databases cannot share one SQL transaction, so we will eventually implement a Saga pattern with compensating transactions. We start with a simpler version and build up.
