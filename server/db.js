
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import * as libsql from "@prisma/adapter-libsql";
import { PrismaClient } from "./generated/prisma/client.ts";

const PrismaLibSQL = libsql.PrismaLibSQL ?? libsql.PrismaLibSql;

let adapter;

// use Turso for the hosted website
if (process.env.NODE_ENV === "production" ||
    process.env.TURSO_DATABASE_URL) {

  if (!process.env.TURSO_DATABASE_URL ||
      !process.env.TURSO_AUTH_TOKEN) {
    throw new Error("Missing Turso database configuration");
  }

  adapter = new PrismaLibSQL({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
  });

} else {
  // use SQLite when running locally
  adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL
  });
}

export const prisma = new PrismaClient({ adapter });

const connect = async () => {
  try {
    await prisma.$connect();
    console.log("Database connected through Prisma");
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
};

const disconnect = async () => {
  await prisma.$disconnect();
};

export async function rows(sql, params = [], client = prisma) {
  return await client.$queryRawUnsafe(sql, ...params);
}

export async function run(sql, params = [], client = prisma) {
  return await client.$executeRawUnsafe(sql, ...params);
}

export { connect, disconnect };
