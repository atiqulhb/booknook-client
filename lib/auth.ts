import "server-only";

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

if (!mongoUri) {
  throw new Error("MONGODB_URI is required to configure Better Auth.");
}

/**
 * Keep a single MongoClient across dev-mode reloads so hot updates do not
 * open a new connection pool on every recompile.
 */
const globalForAuth = globalThis as typeof globalThis & {
  __booknookMongoClient?: MongoClient;
};

const mongoClient =
  globalForAuth.__booknookMongoClient ??
  new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10_000 });

if (process.env.NODE_ENV !== "production") {
  globalForAuth.__booknookMongoClient = mongoClient;
}

const db = mongoClient.db(process.env.MONGODB_DB ?? "booknook");

const googleClientId = process.env.BETTER_AUTH_GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.BETTER_AUTH_GOOGLE_SECRET;

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

function readPassword(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null || !("password" in body)) {
    return undefined;
  }

  const password = (body as { password: unknown }).password;
  return typeof password === "string" ? password : undefined;
}

export const auth = betterAuth({
  appName: "BookNook",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client: mongoClient,
    // The development MongoDB instance is a standalone server without a
    // replica set, so multi-document transactions are unavailable.
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
    // The assignment requires registration to finish at the login screen.
    autoSignIn: false,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
      },
    }),
    // Must be the final plugin so server-side auth calls can write cookies.
    nextCookies(),
  ],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const password = readPassword(ctx.body);

      if (password !== undefined && !passwordPattern.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and include an uppercase and a lowercase letter.",
        });
      }
    }),
  },
});
