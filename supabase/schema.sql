-- Since Supabase handles auth in auth.users, we reference it directly.
-- Table: profiles
CREATE TABLE public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  past_goal text not null,
  current_state text not null,
  blocker text,
  focus_areas text[] not null,
  streak integer default 0 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: tasks
CREATE TABLE public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade not null,
  title text not null,
  area text,
  completed boolean default false not null,
  date date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Setup (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can select their own profile." ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own tasks." ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can select their own tasks." ON public.tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own tasks." ON public.tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks." ON public.tasks FOR DELETE USING (auth.uid() = user_id);
