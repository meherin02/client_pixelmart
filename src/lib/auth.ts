import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { authMongoClient } from "./auth-db";

const database = authMongoClient.db(process.env.MONGODB_DATABASE ?? "pixelmart");
const baseURL = process.env.BETTER_AUTH_URL;
if (!baseURL) throw new Error("BETTER_AUTH_URL is required.");
if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters.");
}

export const auth = betterAuth({
  appName: "PixelMart",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [baseURL],
  database: mongodbAdapter(database, { client: authMongoClient }),
  emailAndPassword: { enabled: true, minPasswordLength: 6, maxPasswordLength: 128, autoSignIn: true },
  socialProviders: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  } : {},
  user: {
    additionalFields: {
      role: { type: "string", required: true, defaultValue: "buyer", input: false },
      accountStatus: { type: "string", required: true, defaultValue: "active", input: false },
      phone: { type: "string", required: false, defaultValue: "", input: false },
      bio: { type: "string", required: false, defaultValue: "", input: false },
    },
  },
  plugins: [jwt({
    jwt: {
      issuer: baseURL,
      audience: baseURL,
      expirationTime: "15m",
      definePayload: ({ user }) => ({
        sub: user.id,
        email: user.email,
        role: (user as { role?: string }).role ?? "buyer",
      }),
    },
  })],
});
