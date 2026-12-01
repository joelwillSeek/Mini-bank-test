import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'apps/account-service/prisma/schema.prisma',
  migrations: { path: 'apps/account-service/prisma/migrations' },
  datasource: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5433/account_db',
  },
});
