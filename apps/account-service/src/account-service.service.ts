import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from './prisma.service.js';

@Injectable()
export class AccountServiceService {
  constructor(private readonly prisma: PrismaService) {}

  createCustomer(data: { name: string; email: string }) {
    return this.prisma.customer.create({ data });
  }

  createAccount(data: { customerId: string; initialBalance?: number }) {
    const accountNumber = `AC${Date.now()}${Math.floor(Math.random() * 1000)}`;
    return this.prisma.account.create({
      data: {
        accountNumber,
        customerId: data.customerId,
        balance: data.initialBalance ?? 0,
      },
    });
  }

  listAccounts() {
    return this.prisma.account.findMany({
      orderBy: { createdAt: 'desc' },
      include: { customer: { select: { id: true, name: true, email: true } } },
    });
  }

  async getAccount(accountNumber: string) {
    const account = await this.prisma.account.findUnique({
      where: { accountNumber },
    });
    if (!account) throw new RpcException('Account not found');
    return account;
  }

  async getBalance(accountNumber: string) {
    const account = await this.getAccount(accountNumber);
    return { accountNumber, balance: account.balance.toString() };
  }

  async deposit(accountNumber: string, amount: number) {
    if (amount <= 0) throw new RpcException('Amount must be positive');
    await this.getAccount(accountNumber);
    return this.prisma.account.update({
      where: { accountNumber },
      data: { balance: { increment: amount } },
    });
  }

  async withdraw(accountNumber: string, amount: number) {
    if (amount <= 0) throw new RpcException('Amount must be positive');
    // Single conditional UPDATE: atomic, so concurrent withdrawals cannot overdraw.
    const { count } = await this.prisma.account.updateMany({
      where: { accountNumber, balance: { gte: amount } },
      data: { balance: { decrement: amount } },
    });
    if (count === 0) {
      await this.getAccount(accountNumber);
      throw new RpcException('Insufficient funds');
    }
    return this.getAccount(accountNumber);
  }
}
