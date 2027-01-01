import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvFiles() {
  for (const file of [".env.local", ".env"]) {
    const envPath = resolve(process.cwd(), file);
    if (!existsSync(envPath)) continue;

    const content = readFileSync(envPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const rawValue = trimmed.slice(eqIndex + 1).trim();
      const value = rawValue.replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

async function seedAdmin() {
  loadEnvFiles();

  const name = process.env.ADMIN_NAME || "Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in .env or .env.local.");
  }
  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env or .env.local."
    );
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
  }

  const { connectMongoClient } = await import("../lib/mongo-client");
  const { auth } = await import("../lib/auth");

  const client = await connectMongoClient();
  const ctx = await auth.$context;

  try {
    const existing = await ctx.internalAdapter.findUserByEmail(email, {
      includeAccounts: true,
    });
    const hashedPassword = await ctx.password.hash(password);

    if (existing?.user) {
      await ctx.internalAdapter.updateUser(existing.user.id, {
        name,
        role: "admin",
        emailVerified: true,
      });

      const credentialAccount = existing.accounts.find(
        (acc) => acc.providerId === "credential"
      );

      if (credentialAccount) {
        await ctx.internalAdapter.updateAccount(credentialAccount.id, {
          password: hashedPassword,
        });
      } else {
        await ctx.internalAdapter.createAccount({
          userId: existing.user.id,
          providerId: "credential",
          accountId: existing.user.id,
          password: hashedPassword,
        });
      }

      console.log(`Updated admin user: ${email}`);
      return;
    }

    const user = await ctx.internalAdapter.createUser(
      {
        name,
        email,
        emailVerified: true,
        role: "admin",
      },
      { method: "admin" }
    );

    await ctx.internalAdapter.createAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: hashedPassword,
    });

    console.log(`Created admin user: ${email}`);
  } finally {
    await client.close();
  }
}

seedAdmin().catch((error) => {
  console.error("Admin seed failed:", error);
  process.exitCode = 1;
});
