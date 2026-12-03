export type Role = "owner" | "tech" | "customer";
export type Trade =
  | "hvac"
  | "plumbing"
  | "electrical"
  | "garage_doors"
  | "roofing"
  | "general";

export type ReferralStatus =
  | "new"
  | "contacted"
  | "scheduled"
  | "won"
  | "lost"
  | "paid";

export type CustomerStatus = "active" | "lapsed" | "lead";
export type CampaignType = "lifecycle" | "winback" | "referral_ask" | "spiff";
export type PayoutStatus = "pending" | "processing" | "paid" | "failed";

export interface Organization {
  id: string;
  name: string;
  trade: Trade;
  phone: string | null;
  reward_amount_cents: number;
  tech_spiff_cents: number;
  brand_color: string;
  created_at: string;
}

export interface User {
  id: string;
  org_id: string;
  email: string;
  password_hash: string;
  name: string;
  role: Role;
  phone: string | null;
  created_at: string;
}

export interface Customer {
  id: string;
  org_id: string;
  user_id: string | null;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  last_service_at: string | null;
  status: CustomerStatus;
  created_at: string;
}

export interface Technician {
  id: string;
  org_id: string;
  user_id: string | null;
  name: string;
  phone: string | null;
  created_at: string;
}

export interface Referral {
  id: string;
  org_id: string;
  referrer_customer_id: string | null;
  tech_id: string | null;
  referred_name: string;
  referred_phone: string;
  referred_email: string | null;
  status: ReferralStatus;
  source: "web" | "sms" | "share";
  ticket_cents: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Campaign {
  id: string;
  org_id: string;
  name: string;
  type: CampaignType;
  channel: string;
  message_template: string;
  status: "draft" | "active" | "paused";
  sent_count: number;
  reply_count: number;
  created_at: string;
}

export interface Message {
  id: string;
  org_id: string;
  customer_id: string | null;
  campaign_id: string | null;
  direction: "outbound" | "inbound";
  body: string;
  twilio_sid: string | null;
  status: string;
  created_at: string;
}

export interface Payout {
  id: string;
  org_id: string;
  referral_id: string | null;
  customer_id: string | null;
  tech_id: string | null;
  amount_cents: number;
  type: "customer_reward" | "tech_spiff";
  status: PayoutStatus;
  stripe_transfer_id: string | null;
  created_at: string;
  paid_at: string | null;
}

export interface ReferralToken {
  token: string;
  org_id: string;
  customer_id: string | null;
  tech_id: string | null;
  created_at: string;
}

export interface StoreData {
  organizations: Organization[];
  users: User[];
  customers: Customer[];
  technicians: Technician[];
  referrals: Referral[];
  campaigns: Campaign[];
  messages: Message[];
  payouts: Payout[];
  referral_tokens: ReferralToken[];
}
