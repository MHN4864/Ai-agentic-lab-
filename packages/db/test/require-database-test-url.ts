import { exit } from "node:process";

const databaseUrl = process.env.DATABASE_TEST_URL;

if (!databaseUrl) {
  console.error("DATABASE_TEST_URL is required for CI database integration tests.");
  exit(1);
}

let parsed: URL;
try {
  parsed = new URL(databaseUrl);
} catch {
  console.error("DATABASE_TEST_URL must be a valid PostgreSQL connection URL.");
  exit(1);
}

if (!/^postgres(?:ql)?:\/\//i.test(parsed.protocol + "//")) {
  console.error("DATABASE_TEST_URL must use a PostgreSQL connection URL.");
  exit(1);
}

const databaseName = parsed.pathname.slice(1);
if (!/(?:^|_)test$/i.test(databaseName)) {
  console.error("DATABASE_TEST_URL must identify a dedicated database ending in _test or test.");
  exit(1);
}

console.log(`DATABASE_TEST_URL verified for dedicated test database: ${databaseName}`);
