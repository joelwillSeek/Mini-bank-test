// Seeds sample data through the gateway API (so it exercises the real flow):
// a login user, 3 customers with accounts and money, and one transfer.
// Run with: pnpm seed        (apps must be running: pnpm dev)
// Safe to run more than once: each run creates a fresh set of customers.

const BASE = process.env.GATEWAY_URL ?? 'http://localhost:3000';
const run = Date.now().toString(36); // keeps customer emails unique per run

const SEED_USER = { email: 'seed@minibank.test', password: 'password123' };

const PEOPLE = [
  { name: 'Alice', balance: 1000 },
  { name: 'Bob', balance: 200 },
  { name: 'Carol', balance: 5000 },
];

async function call(method, path, body, token) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    console.error(`Cannot reach the gateway at ${BASE}. Is it running? (pnpm dev)`);
    process.exit(1);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { status: res.status, data };
}

async function must(method, path, body, token) {
  const { status, data } = await call(method, path, body, token);
  if (status >= 400) {
    console.error(`${method} ${path} failed (${status}):`, JSON.stringify(data));
    process.exit(1);
  }
  return data;
}

// 1. User: register (ignore "already registered"), then log in.
const reg = await call('POST', '/auth/register', SEED_USER);
if (reg.status >= 400 && reg.status !== 409) {
  console.error('register failed:', JSON.stringify(reg.data));
  process.exit(1);
}
const { accessToken } = await must('POST', '/auth/login', SEED_USER);

// 2. Customers and accounts with starting money.
const accounts = [];
for (const person of PEOPLE) {
  const customer = await must(
    'POST',
    '/customers',
    { name: person.name, email: `${person.name.toLowerCase()}+${run}@example.com` },
    accessToken,
  );
  const account = await must(
    'POST',
    '/accounts',
    { customerId: customer.id, initialBalance: person.balance },
    accessToken,
  );
  accounts.push({ name: person.name, accountNumber: account.accountNumber });
}

// 3. One transfer so there is history and a notification job.
const [alice, bob] = accounts;
const transfer = await must(
  'POST',
  '/transactions/transfer',
  { from: alice.accountNumber, to: bob.accountNumber, amount: 100 },
  accessToken,
);

// 4. Show the result.
console.log('\nSeeded. Current balances:\n');
for (const a of accounts) {
  const { balance } = await must('GET', `/accounts/${a.accountNumber}/balance`, null, accessToken);
  console.log(`  ${a.name.padEnd(6)} ${a.accountNumber}  ${balance} ETB`);
}
console.log(`\nTransfer ${transfer.id}: ${alice.name} -> ${bob.name}, 100 ETB, ${transfer.status}`);
console.log(`\nLogin for Swagger: ${SEED_USER.email} / ${SEED_USER.password}`);
console.log(`\nAccess token (paste into Swagger "Authorize"):\n${accessToken}\n`);
