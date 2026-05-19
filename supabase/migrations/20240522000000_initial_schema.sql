-- Enable extensions
create extension if not exists "vector" with schema "extensions";
create extension if not exists "postgis" with schema "extensions";

-- 1. Profiles
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique,
  full_name text,
  avatar_url text,
  role text check (role in ('creator', 'solver', 'investor', 'admin')),
  bio text,
  sit_score integer default 0,
  location_name text,
  location_coords geography(point),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Projects
create table public.projects (
  id uuid default gen_random_uuid() primary key,
  creator_id uuid references public.profiles(id) not null,
  title text not null,
  description text not null,
  category text check (category in ('health', 'education', 'agriculture', 'emergency', 'other')),
  target_amount decimal(12,2) not null,
  raised_amount decimal(12,2) default 0,
  status text default 'draft' check (status in ('draft', 'published', 'funded', 'completed', 'cancelled')),
  location_name text,
  location_coords geography(point),
  embedding vector(1536), -- For AI matching
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Milestones
create table public.milestones (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  title text not null,
  description text,
  target_amount decimal(12,2),
  status text default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  proof_url text, -- URL to image/video
  proof_geotag geography(point),
  verified_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Donations
create table public.donations (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) not null,
  investor_id uuid references public.profiles(id) not null,
  amount decimal(12,2) not null,
  stripe_payment_id text,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Skills
create table public.skills (
  id uuid default gen_random_uuid() primary key,
  name text unique not null
);

-- 6. Project Skills (Requirements)
create table public.project_skills (
  project_id uuid references public.projects(id) on delete cascade not null,
  skill_id uuid references public.skills(id) on delete cascade not null,
  primary key (project_id, skill_id)
);

-- 7. User Skills (Solvers)
create table public.user_skills (
  user_id uuid references public.profiles(id) on delete cascade not null,
  skill_id uuid references public.skills(id) on delete cascade not null,
  primary key (user_id, skill_id)
);

-- 8. Conversations
create table public.conversations (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Conversation participants (Many-to-Many)
create table public.conversation_participants (
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  primary key (conversation_id, user_id)
);

-- 9. Messages
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS (Row Level Security)
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.donations enable row level security;
alter table public.skills enable row level security;
alter table public.project_skills enable row level security;
alter table public.user_skills enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);
create policy "Users can insert their own profile." on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

-- Projects policies
create policy "Projects are viewable by everyone." on public.projects
  for select using (true);
create policy "Creators can insert their own projects." on public.projects
  for insert with check (auth.uid() = creator_id);
create policy "Creators can update their own projects." on public.projects
  for update using (auth.uid() = creator_id);

-- Donations policies
create policy "Donations are viewable by project creator and donor." on public.donations
  for select using (
    auth.uid() = investor_id or
    exists (
      select 1 from public.projects
      where projects.id = project_id and projects.creator_id = auth.uid()
    )
  );

-- Triggers for updated_at
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger handle_profiles_updated_at before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger handle_projects_updated_at before update on public.projects
  for each row execute procedure public.handle_updated_at();

-- SIT Score logic (Simplified Example)
create or replace function public.increment_sit_score()
returns trigger as $$
begin
  if (TG_OP = 'INSERT') then
    -- When a donation is made, increase investor score
    update public.profiles
    set sit_score = sit_score + (new.amount * 0.5)::integer
    where id = new.investor_id;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger on_donation_increment_sit
  after insert on public.donations
  for each row execute procedure public.increment_sit_score();

-- Project Progress logic
create or replace function public.update_project_raised_amount()
returns trigger as $$
begin
  update public.projects
  set raised_amount = (
    select sum(amount) from public.donations
    where project_id = new.project_id and status = 'succeeded'
  )
  where id = new.project_id;
  return new;
end;
$$ language plpgsql;

create trigger on_donation_update_raised
  after insert or update on public.donations
  for each row execute procedure public.update_project_raised_amount();
