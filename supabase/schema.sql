-- ============================================================
-- Our Story — Anniversary App Backend Schema (Supabase Free Tier)
-- วิธีใช้: เปิด Supabase Dashboard -> SQL Editor -> วางโค้ดนี้แล้วกด Run
-- ============================================================

-- 1) ตารางเก็บข้อมูลความทรงจำทั้งหมด (โปรไฟล์, รายเดือน, โหลรัก, คูปอง, Bucket List, เพลง)
create table if not exists public.anniversary_store (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- เปิด Row Level Security (RLS)
alter table public.anniversary_store enable row level security;

-- อนุญาตให้เว็บแอปอ่านและอัปเดตข้อมูลด้วย Anon Key (ป้องกันด้วยรหัส PIN 6968 ในแอป)
drop policy if exists "Allow public read anniversary_store" on public.anniversary_store;
create policy "Allow public read anniversary_store"
  on public.anniversary_store
  for select
  using (true);

drop policy if exists "Allow public upsert anniversary_store" on public.anniversary_store;
create policy "Allow public upsert anniversary_store"
  on public.anniversary_store
  for insert
  with check (true);

drop policy if exists "Allow public update anniversary_store" on public.anniversary_store;
create policy "Allow public update anniversary_store"
  on public.anniversary_store
  for update
  using (true)
  with check (true);

-- 2) สร้าง Storage Bucket ชื่อ "memories" สำหรับเก็บรูปโพลารอยด์และไฟล์เพลง MP3
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do nothing;

drop policy if exists "Public read memories" on storage.objects;
create policy "Public read memories"
  on storage.objects
  for select
  using (bucket_id = 'memories');

drop policy if exists "Public upload memories" on storage.objects;
create policy "Public upload memories"
  on storage.objects
  for insert
  with check (bucket_id = 'memories');

drop policy if exists "Public update memories" on storage.objects;
create policy "Public update memories"
  on storage.objects
  for update
  using (bucket_id = 'memories');
