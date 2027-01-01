import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { getMongoClient, getMongoDb } from "@/lib/mongo-client";

const client = getMongoClient();
const db = getMongoDb();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
    // Public sign-up is disabled; create admin via `npm run seed:admin`.
    disableSignUp: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  plugins: [
    // Keep nextCookies() last so cookies are set properly in Next.js Server Actions
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
