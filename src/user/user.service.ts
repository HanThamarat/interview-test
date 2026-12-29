import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { User } from './user.model.js';

const toCents = (amount: number): number => Math.round(amount * 100);

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getUser(name: string): Promise<User | null> {
    const user = await this.prisma.user.findFirst({
      where: { name },
      include: {
        accounts: {
          orderBy: { id: 'asc' },
          include: {
            incoming: true,
            outgoing: { include: { children: true } },
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    const accounts = user.accounts.map((account) => {
      let balance = 0;
      let held = 0;

      for (const tx of account.incoming) {
        if (tx.status === 'COMPLETED') {
          balance += toCents(tx.amount);
        }
      }

      for (const tx of account.outgoing) {
        if (tx.status === 'COMPLETED') {
          balance -= toCents(tx.amount);
        } else if (tx.status === 'HELD' && tx.children.length === 0) {
          held += toCents(tx.amount);
        }
      }

      return {
        id: account.id,
        currency: account.currency,
        balance: balance / 100,
        available: (balance - held) / 100,
      };
    });

    return { name: user.name, accounts };
  }
}
