
create table if not exists public.ai_rate_limits (
    user_id uuid primary key
        references public.profiles(id) on delete cascade,
    window_start timestamptz not null,
    request_count integer not null default 0
        check (request_count >= 0)
);

alter table public.ai_rate_limits
enable row level security;

revoke all on public.ai_rate_limits
from public, anon, authenticated;

create or replace function public.consume_ai_quota()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_now timestamptz := now();
    v_count integer;
begin
    if v_user_id is null then
        raise exception 'Authentication required'
            using errcode = '42501';
    end if;

    if not exists (
        select 1
        from public.profiles
        where id = v_user_id
          and role = 'Creator'
    ) then
        raise exception 'Creator access required'
            using errcode = '42501';
    end if;

    insert into public.ai_rate_limits as limits (
        user_id,
        window_start,
        request_count
    )
    values (
        v_user_id,
        v_now,
        1
    )
    on conflict (user_id)
    do update set
        window_start = case
            when limits.window_start <= v_now - interval '1 hour'
            then v_now
            else limits.window_start
        end,
        request_count = case
            when limits.window_start <= v_now - interval '1 hour'
            then 1
            else limits.request_count + 1
        end
    where
        limits.window_start <= v_now - interval '1 hour'
        or limits.request_count < 10
    returning request_count into v_count;

    return v_count is not null;
end;
$$;

revoke all on function public.consume_ai_quota()
from public, anon, authenticated;

grant execute on function public.consume_ai_quota()
to authenticated;
