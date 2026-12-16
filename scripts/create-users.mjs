import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const CONFIG = {
  passwordLength: 24,
  profileRetries: 10,
  profileRetryDelay: 300,
};

const USERS = [
  {
    email: "arandamartin0609@gmail.com",
    displayName: "Ayudante Uno",
    role: "helper",
  },
];

function createAdminClient() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Faltan las variables de entorno de Supabase.");
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

const supabase = createAdminClient();

function generatePassword() {
  return randomBytes(CONFIG.passwordLength)
    .toString("base64url")
    .slice(0, CONFIG.passwordLength);
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForProfile(userId) {
  for (let attempt = 1; attempt <= CONFIG.profileRetries; attempt++) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Error consultando perfil: ${error.message}`);
    }

    if (data) return;

    if (attempt < CONFIG.profileRetries) {
      await sleep(CONFIG.profileRetryDelay);
    }
  }

  throw new Error(`No se encontró el perfil del usuario ${userId}.`);
}

async function updateProfile(userId, user) {
  await waitForProfile(userId);

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: user.displayName,
      role: user.role,
    })
    .eq("id", userId);

  if (error) {
    throw new Error(`Error actualizando perfil: ${error.message}`);
  }
}

async function createUser(user) {
  const email = normalizeEmail(user.email);
  const password = generatePassword();

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: user.displayName,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  const userId = data.user.id;
  await updateProfile(userId, user);

  return {
    email,
    password,
    role: user.role,
    userId,
  };
}

async function main() {
  const credentials = [];
  const failures = [];

  for (const user of USERS) {
    try {
      const account = await createUser(user);
      credentials.push(account);
    } catch (error) {
      failures.push({
        email: user.email,
        error: error.message,
      });
    }
  }

  console.log(
    `\nListo: ${credentials.length} creados, ${failures.length} fallidos.`,
  );

  if (credentials.length > 0) {
    console.log("\nCredenciales:");
    for (const item of credentials) {
      console.log(`- ${item.email} | ${item.password} | ${item.role}`);
    }
  }

  if (failures.length > 0) {
    console.log("\nErrores:");
    for (const fail of failures) {
      console.log(`- ${fail.email}: ${fail.error}`);
    }
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Error fatal:", error.message);
  process.exitCode = 1;
});
