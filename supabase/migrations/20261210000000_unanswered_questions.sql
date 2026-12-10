-- Questions the assistant couldn't answer from the menu/FAQ.
-- The owner reads this list (Supabase → Table Editor) to see what to add to the FAQ.
create table if not exists unanswered_questions (
  id bigint generated always as identity primary key,
  question text not null,
  created_at timestamptz not null default now()
);

-- Locked: only the chat function (service role) can read or write.
alter table unanswered_questions enable row level security;
