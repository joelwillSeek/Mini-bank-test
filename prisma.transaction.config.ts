import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'apps/transaction-service/prisma/schema.prisma',
  migrations: { path: 'apps/transaction-service/prisma/migrations' },
  datasource: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5434/transaction_db',
  },
});
