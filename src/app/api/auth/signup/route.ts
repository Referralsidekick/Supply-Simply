import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  createOrganization,
  createUser,
  findUserByEmail,
  insertToken,
} from "@/lib/db";
import { uid } from "@/lib/utils";
import type { Trade } from "@/lib/types";

const schema = z.object({
  companyName: z.string().min(2),
  trade: z.enum([
    "hvac",
    "plumbing",
    "electrical",
    "garage_doors",
    "roofing",
    "general",
  ]),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const existing = await findUserByEmail(body.email);
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 },
      );
    }

    const orgId = uid("org");
    const userId = uid("user");
    const now = new Date().toISOString();
    const password_hash = await bcrypt.hash(body.password, 10);

    await createOrganization({
      id: orgId,
      name: body.companyName,
      trade: body.trade as Trade,
      phone: body.phone || null,
      reward_amount_cents: 2500,
      tech_spiff_cents: 5000,
      brand_color: "#E85D04",
      created_at: now,
    });

    await createUser({
      id: userId,
      org_id: orgId,
      email: body.email.toLowerCase(),
      password_hash,
      name: body.name,
      role: "owner",
      phone: body.phone || null,
      created_at: now,
    });

    await insertToken({
      token: `${orgId.slice(0, 8)}-refer`,
      org_id: orgId,
      customer_id: null,
      tech_id: null,
      created_at: now,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof z.ZodError
        ? error.issues[0]?.message
        : error instanceof Error
          ? error.message
          : "Signup failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
