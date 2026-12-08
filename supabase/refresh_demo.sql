-- =========================================================
-- Myduit Gweh: segarkan data demo pemain ke tanggal hari ini.
-- Jalankan di SQL Editor kapan saja (mis. sebelum penilaian).
-- Menggeser semua tanggal milik pemain@myduitgweh.app supaya
-- transaksi terakhir = hari ini dan anggaran ikut bulan berjalan.
-- Aman dijalankan berulang; kalau data sudah terbaru, tidak ada yang berubah.
-- =========================================================
do $$
declare
  uid uuid;
  d   int;   -- geser hari
  m   int;   -- geser bulan (untuk anggaran)
begin
  select id into uid from auth.users where email = 'pemain@myduitgweh.app';
  if uid is null then raise notice 'akun demo tidak ada'; return; end if;

  select public.today_wib() - max(occurred_on) into d from public.transactions where user_id = uid;
  if d is null or d <= 0 then raise notice 'data demo sudah terbaru'; return; end if;
  select (extract(year from age(date_trunc('month', public.today_wib()), date_trunc('month', max(occurred_on)))) * 12
        + extract(month from age(date_trunc('month', public.today_wib()), date_trunc('month', max(occurred_on)))))::int
    into m from public.transactions where user_id = uid;

  -- Matikan trigger log/XP/guard selama geser tanggal (bukan aktivitas user)
  alter table public.transactions     disable trigger log_activity;
  alter table public.budgets          disable trigger log_activity;
  alter table public.savings_goals    disable trigger log_activity;
  alter table public.savings_goals    disable trigger goal_before_update;
  alter table public.goal_deposits    disable trigger log_activity;
  alter table public.challenge_claims disable trigger log_activity;
  alter table public.profiles         disable trigger log_activity;
  alter table public.profiles         disable trigger guard_profile;

  update public.transactions  set occurred_on  = occurred_on + d  where user_id = uid;
  update public.goal_deposits set deposited_on = deposited_on + d where user_id = uid;
  update public.savings_goals set deadline = deadline + d, completed_at = completed_at + make_interval(days => d) where user_id = uid;
  -- dua langkah supaya unique (user, kategori, bulan) / (tantangan, user, tanggal) tidak bentrok di tengah update
  if m > 0 then
    update public.budgets set month = (month + make_interval(months => m + 1200))::date where user_id = uid;
    update public.budgets set month = (month - make_interval(months => 1200))::date where user_id = uid;
  end if;
  update public.challenge_claims set claim_date = claim_date + d + 36500 where user_id = uid;
  update public.challenge_claims set claim_date = claim_date - 36500 where user_id = uid;
  update public.user_achievements set unlocked_at = unlocked_at + make_interval(days => d) where user_id = uid;
  update public.activity_logs     set created_at  = created_at  + make_interval(days => d) where user_id = uid;
  update public.profiles set last_activity_date = last_activity_date + d where id = uid;

  alter table public.transactions     enable trigger log_activity;
  alter table public.budgets          enable trigger log_activity;
  alter table public.savings_goals    enable trigger log_activity;
  alter table public.savings_goals    enable trigger goal_before_update;
  alter table public.goal_deposits    enable trigger log_activity;
  alter table public.challenge_claims enable trigger log_activity;
  alter table public.profiles         enable trigger log_activity;
  alter table public.profiles         enable trigger guard_profile;

  raise notice 'data demo digeser % hari, anggaran % bulan', d, m;
end $$;
