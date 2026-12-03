import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { buildSeedData } from "./seed";
import type {
  Campaign,
  Customer,
  Message,
  Organization,
  Payout,
  Referral,
  ReferralToken,
  StoreData,
  Technician,
  User,
} from "./types";

type GlobalStore = {
  __rsStore?: StoreData;
  __rsStoreReady?: Promise<StoreData>;
  __rsPool?: pg.Pool;
};

const g = globalThis as typeof globalThis & GlobalStore;

function clone<T>(value: T): T {
  return structuredClone(value);
}

async function ensureMemoryStore(): Promise<StoreData> {
  if (g.__rsStore) return g.__rsStore;
  if (!g.__rsStoreReady) {
    g.__rsStoreReady = buildSeedData()
      .then((data) => {
        g.__rsStore = data;
        return data;
      })
      .catch((error) => {
        g.__rsStoreReady = undefined;
        throw error;
      });
  }
  return g.__rsStoreReady;
}

function hasPostgres() {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  return url.startsWith("postgres");
}

function pool() {
  if (!g.__rsPool) {
    g.__rsPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      ssl:
        process.env.DATABASE_SSL === "false"
          ? undefined
          : { rejectUnauthorized: false },
    });
  }
  return g.__rsPool;
}

async function migratePostgres() {
  const dir = path.join(process.cwd(), "migrations");
  const files = (await readdir(dir).catch(() => [])).filter((f) =>
    f.endsWith(".sql"),
  );
  files.sort();
  for (const file of files) {
    const sql = await readFile(path.join(dir, file), "utf8");
    await pool().query(sql);
  }
}

let migrated = false;
async function ensurePostgres() {
  if (!migrated) {
    await migratePostgres();
    const { rows } = await pool().query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM organizations",
    );
    if (Number(rows[0]?.count ?? 0) === 0) {
      await seedPostgres(await buildSeedData());
    }
    migrated = true;
  }
}

async function seedPostgres(data: StoreData) {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    for (const org of data.organizations) {
      await client.query(
        `INSERT INTO organizations (id, name, trade, phone, reward_amount_cents, tech_spiff_cents, brand_color, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [
          org.id,
          org.name,
          org.trade,
          org.phone,
          org.reward_amount_cents,
          org.tech_spiff_cents,
          org.brand_color,
          org.created_at,
        ],
      );
    }
    for (const user of data.users) {
      await client.query(
        `INSERT INTO users (id, org_id, email, password_hash, name, role, phone, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [
          user.id,
          user.org_id,
          user.email,
          user.password_hash,
          user.name,
          user.role,
          user.phone,
          user.created_at,
        ],
      );
    }
    for (const c of data.customers) {
      await client.query(
        `INSERT INTO customers (id, org_id, user_id, name, phone, email, address, last_service_at, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
        [
          c.id,
          c.org_id,
          c.user_id,
          c.name,
          c.phone,
          c.email,
          c.address,
          c.last_service_at,
          c.status,
          c.created_at,
        ],
      );
    }
    for (const t of data.technicians) {
      await client.query(
        `INSERT INTO technicians (id, org_id, user_id, name, phone, created_at)
         VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
        [t.id, t.org_id, t.user_id, t.name, t.phone, t.created_at],
      );
    }
    for (const r of data.referrals) {
      await client.query(
        `INSERT INTO referrals (id, org_id, referrer_customer_id, tech_id, referred_name, referred_phone, referred_email, status, source, ticket_cents, notes, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          r.org_id,
          r.referrer_customer_id,
          r.tech_id,
          r.referred_name,
          r.referred_phone,
          r.referred_email,
          r.status,
          r.source,
          r.ticket_cents,
          r.notes,
          r.created_at,
          r.updated_at,
        ],
      );
    }
    for (const c of data.campaigns) {
      await client.query(
        `INSERT INTO campaigns (id, org_id, name, type, channel, message_template, status, sent_count, reply_count, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
        [
          c.id,
          c.org_id,
          c.name,
          c.type,
          c.channel,
          c.message_template,
          c.status,
          c.sent_count,
          c.reply_count,
          c.created_at,
        ],
      );
    }
    for (const m of data.messages) {
      await client.query(
        `INSERT INTO messages (id, org_id, customer_id, campaign_id, direction, body, twilio_sid, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
        [
          m.id,
          m.org_id,
          m.customer_id,
          m.campaign_id,
          m.direction,
          m.body,
          m.twilio_sid,
          m.status,
          m.created_at,
        ],
      );
    }
    for (const p of data.payouts) {
      await client.query(
        `INSERT INTO payouts (id, org_id, referral_id, customer_id, tech_id, amount_cents, type, status, stripe_transfer_id, created_at, paid_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.org_id,
          p.referral_id,
          p.customer_id,
          p.tech_id,
          p.amount_cents,
          p.type,
          p.status,
          p.stripe_transfer_id,
          p.created_at,
          p.paid_at,
        ],
      );
    }
    for (const t of data.referral_tokens) {
      await client.query(
        `INSERT INTO referral_tokens (token, org_id, customer_id, tech_id, created_at)
         VALUES ($1,$2,$3,$4,$5) ON CONFLICT (token) DO NOTHING`,
        [t.token, t.org_id, t.customer_id, t.tech_id, t.created_at],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getStore(): Promise<StoreData> {
  if (hasPostgres()) {
    await ensurePostgres();
    const [
      organizations,
      users,
      customers,
      technicians,
      referrals,
      campaigns,
      messages,
      payouts,
      referral_tokens,
    ] = await Promise.all([
      pool().query<Organization>("SELECT * FROM organizations"),
      pool().query<User>("SELECT * FROM users"),
      pool().query<Customer>("SELECT * FROM customers"),
      pool().query<Technician>("SELECT * FROM technicians"),
      pool().query<Referral>("SELECT * FROM referrals ORDER BY created_at DESC"),
      pool().query<Campaign>("SELECT * FROM campaigns ORDER BY created_at DESC"),
      pool().query<Message>("SELECT * FROM messages ORDER BY created_at DESC"),
      pool().query<Payout>("SELECT * FROM payouts ORDER BY created_at DESC"),
      pool().query<ReferralToken>("SELECT * FROM referral_tokens"),
    ]);
    return {
      organizations: organizations.rows,
      users: users.rows,
      customers: customers.rows,
      technicians: technicians.rows,
      referrals: referrals.rows,
      campaigns: campaigns.rows,
      messages: messages.rows,
      payouts: payouts.rows,
      referral_tokens: referral_tokens.rows,
    };
  }
  return clone(await ensureMemoryStore());
}

export async function mutateStore<T>(
  fn: (store: StoreData) => T | Promise<T>,
): Promise<T> {
  if (hasPostgres()) {
    // For postgres path, callers should use specific write helpers.
    // This keeps a compatible surface for memory mode.
    const store = await getStore();
    return fn(store);
  }
  const store = await ensureMemoryStore();
  const result = await fn(store);
  g.__rsStore = store;
  return result;
}

export async function findUserByEmail(email: string) {
  if (hasPostgres()) {
    await ensurePostgres();
    const { rows } = await pool().query<User>(
      "SELECT * FROM users WHERE lower(email)=lower($1) LIMIT 1",
      [email],
    );
    return rows[0] ?? null;
  }
  const store = await ensureMemoryStore();
  return (
    store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ??
    null
  );
}

export async function findUserById(id: string) {
  if (hasPostgres()) {
    await ensurePostgres();
    const { rows } = await pool().query<User>(
      "SELECT * FROM users WHERE id=$1 LIMIT 1",
      [id],
    );
    return rows[0] ?? null;
  }
  const store = await ensureMemoryStore();
  return store.users.find((u) => u.id === id) ?? null;
}

export async function createUser(user: User) {
  if (hasPostgres()) {
    await ensurePostgres();
    await pool().query(
      `INSERT INTO users (id, org_id, email, password_hash, name, role, phone, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        user.id,
        user.org_id,
        user.email,
        user.password_hash,
        user.name,
        user.role,
        user.phone,
        user.created_at,
      ],
    );
    return user;
  }
  await mutateStore((store) => {
    store.users.push(user);
  });
  return user;
}

export async function createOrganization(org: Organization) {
  if (hasPostgres()) {
    await ensurePostgres();
    await pool().query(
      `INSERT INTO organizations (id, name, trade, phone, reward_amount_cents, tech_spiff_cents, brand_color, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        org.id,
        org.name,
        org.trade,
        org.phone,
        org.reward_amount_cents,
        org.tech_spiff_cents,
        org.brand_color,
        org.created_at,
      ],
    );
    return org;
  }
  await mutateStore((store) => {
    store.organizations.push(org);
  });
  return org;
}

export async function insertReferral(referral: Referral) {
  if (hasPostgres()) {
    await ensurePostgres();
    await pool().query(
      `INSERT INTO referrals (id, org_id, referrer_customer_id, tech_id, referred_name, referred_phone, referred_email, status, source, ticket_cents, notes, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        referral.id,
        referral.org_id,
        referral.referrer_customer_id,
        referral.tech_id,
        referral.referred_name,
        referral.referred_phone,
        referral.referred_email,
        referral.status,
        referral.source,
        referral.ticket_cents,
        referral.notes,
        referral.created_at,
        referral.updated_at,
      ],
    );
    return referral;
  }
  await mutateStore((store) => {
    store.referrals.unshift(referral);
  });
  return referral;
}

export async function updateReferral(
  id: string,
  patch: Partial<Referral>,
): Promise<Referral | null> {
  if (hasPostgres()) {
    await ensurePostgres();
    const current = (
      await pool().query<Referral>("SELECT * FROM referrals WHERE id=$1", [id])
    ).rows[0];
    if (!current) return null;
    const next = { ...current, ...patch, updated_at: new Date().toISOString() };
    await pool().query(
      `UPDATE referrals SET status=$2, ticket_cents=$3, notes=$4, tech_id=$5, updated_at=$6 WHERE id=$1`,
      [
        id,
        next.status,
        next.ticket_cents,
        next.notes,
        next.tech_id,
        next.updated_at,
      ],
    );
    return next;
  }
  return mutateStore((store) => {
    const idx = store.referrals.findIndex((r) => r.id === id);
    if (idx < 0) return null;
    store.referrals[idx] = {
      ...store.referrals[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    return store.referrals[idx];
  });
}

export async function insertMessage(message: Message) {
  if (hasPostgres()) {
    await ensurePostgres();
    await pool().query(
      `INSERT INTO messages (id, org_id, customer_id, campaign_id, direction, body, twilio_sid, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        message.id,
        message.org_id,
        message.customer_id,
        message.campaign_id,
        message.direction,
        message.body,
        message.twilio_sid,
        message.status,
        message.created_at,
      ],
    );
    return message;
  }
  await mutateStore((store) => {
    store.messages.unshift(message);
  });
  return message;
}

export async function insertPayout(payout: Payout) {
  if (hasPostgres()) {
    await ensurePostgres();
    await pool().query(
      `INSERT INTO payouts (id, org_id, referral_id, customer_id, tech_id, amount_cents, type, status, stripe_transfer_id, created_at, paid_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        payout.id,
        payout.org_id,
        payout.referral_id,
        payout.customer_id,
        payout.tech_id,
        payout.amount_cents,
        payout.type,
        payout.status,
        payout.stripe_transfer_id,
        payout.created_at,
        payout.paid_at,
      ],
    );
    return payout;
  }
  await mutateStore((store) => {
    store.payouts.unshift(payout);
  });
  return payout;
}

export async function updatePayout(id: string, patch: Partial<Payout>) {
  if (hasPostgres()) {
    await ensurePostgres();
    const current = (
      await pool().query<Payout>("SELECT * FROM payouts WHERE id=$1", [id])
    ).rows[0];
    if (!current) return null;
    const next = { ...current, ...patch };
    await pool().query(
      `UPDATE payouts SET status=$2, stripe_transfer_id=$3, paid_at=$4 WHERE id=$1`,
      [id, next.status, next.stripe_transfer_id, next.paid_at],
    );
    return next;
  }
  return mutateStore((store) => {
    const idx = store.payouts.findIndex((p) => p.id === id);
    if (idx < 0) return null;
    store.payouts[idx] = { ...store.payouts[idx], ...patch };
    return store.payouts[idx];
  });
}

export async function findToken(token: string) {
  if (hasPostgres()) {
    await ensurePostgres();
    const { rows } = await pool().query<ReferralToken>(
      "SELECT * FROM referral_tokens WHERE token=$1 LIMIT 1",
      [token],
    );
    return rows[0] ?? null;
  }
  const store = await ensureMemoryStore();
  return store.referral_tokens.find((t) => t.token === token) ?? null;
}

export async function insertToken(token: ReferralToken) {
  if (hasPostgres()) {
    await ensurePostgres();
    await pool().query(
      `INSERT INTO referral_tokens (token, org_id, customer_id, tech_id, created_at)
       VALUES ($1,$2,$3,$4,$5)`,
      [token.token, token.org_id, token.customer_id, token.tech_id, token.created_at],
    );
    return token;
  }
  await mutateStore((store) => {
    store.referral_tokens.push(token);
  });
  return token;
}

export function dbMode() {
  return hasPostgres() ? "postgres" : "memory";
}
