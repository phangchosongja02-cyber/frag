-- Frag: initial schema
-- Run via Supabase SQL editor, or `supabase db push` if using the CLI.

create table if not exists orders (
  id text primary key,                      -- e.g. FRG-8F2K9D
  user_id uuid references auth.users(id) not null,
  game text not null,
  package_label text not null,
  amount_inr integer not null,              -- store paise-free rupees; switch to integer paise if you need sub-rupee precision
  player_id text,
  zone_id text,
  verified_username text,                   -- from the Volsever check, snapshot at order time
  status text not null default 'pending'
    check (status in ('pending','payment_pending','paid','fulfilling','completed','failed')),
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists support_messages (
  id bigint generated always as identity primary key,
  channel text not null default 'telegram',
  chat_id text not null,
  from_username text,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- Row Level Security: a user can only ever see their own orders.
-- The Telegram webhook and any admin tooling use the service-role key,
-- which bypasses RLS entirely — so support_messages has no public policy.
alter table orders enable row level security;
alter table support_messages enable row level security;

create policy "Users can view their own orders"
  on orders for select
  using (auth.uid() = user_id);

create policy "Users can insert their own orders"
  on orders for insert
  with check (auth.uid() = user_id);

-- No update/delete policy for regular users — status transitions
-- (paid, fulfilling, completed) must go through server-side code using
-- the service-role key after verifying the Razorpay webhook, never
-- directly from the client.
