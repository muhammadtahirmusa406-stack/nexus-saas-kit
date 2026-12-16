-- 13-notifications-email-hub: In-App Alerts & User Channel Preferences
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  action_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_unread on public.notifications(user_id, is_read);

alter table public.notifications enable row level security;

create policy "Users manage own notifications"
  on public.notifications for all
  using (user_id = auth.uid());
