drop policy if exists "public submit takrim notes" on public.takrim_notes;

create policy "public submit friend notes"
on public.takrim_notes
for insert
to anon, authenticated
with check (
  entry_type = 'note'
  and char_length(btrim(message)) between 1 and 500
  and (visitor_name is null or char_length(btrim(visitor_name)) <= 80)
  and exists (
    select 1
    from public.friends f
    where f.id = friend_id
      and f.is_published = true
  )
);
