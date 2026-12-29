-- L'invité indique s'il vient seul ou en couple (wish) ; les mariés gardent la décision (party).
alter table public.save_the_date_responses add column wish text check (wish in ('solo', 'couple'));
alter table public.save_the_date_responses add constraint save_the_date_responses_absent_wish_check check (attending or wish is null);
grant select (wish) on public.save_the_date_responses to authenticated;
