
begin;

create type public.user_role as enum (
    'Creator',
    'Reviewer'
);

create type public.request_status as enum (
    'Draft',
    'Submitted',
    'Approved',
    'Rejected',
    'Cancelled'
);

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null default 'User',
    role public.user_role not null default 'Creator',
    created_at timestamptz not null default now()
);

create table public.requests (
    id uuid primary key default gen_random_uuid(),
    title text not null
        check (char_length(trim(title)) between 3 and 150),
    description text not null
        check (char_length(trim(description)) between 10 and 5000),
    status public.request_status not null default 'Draft',
    created_by uuid not null references public.profiles(id),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.request_history (
    id uuid primary key default gen_random_uuid(),
    request_id uuid not null
        references public.requests(id) on delete cascade,
    actor_id uuid not null references public.profiles(id),
    from_status public.request_status,
    to_status public.request_status not null,
    created_at timestamptz not null default now()
);

create index requests_created_by_idx
    on public.requests(created_by);

create index requests_status_idx
    on public.requests(status);

create index requests_created_at_idx
    on public.requests(created_at desc);

create index request_history_request_idx
    on public.request_history(request_id, created_at desc);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, full_name, role)
    values (
        new.id,
        coalesce(
            nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
            'User'
        ),
        'Creator'
    );

    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create function public.get_my_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
    select role
    from public.profiles
    where id = auth.uid();
$$;

create function public.enforce_request_workflow()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    actor_role public.user_role;
begin
    actor_role := public.get_my_role();

    if auth.uid() is null or actor_role is null then
        raise exception 'Authentication required'
            using errcode = '42501';
    end if;

    if tg_op = 'INSERT' then
        if actor_role <> 'Creator'
            or new.created_by <> auth.uid() then
            raise exception 'Only creators can create their own requests'
                using errcode = '42501';
        end if;

        if new.status <> 'Draft' then
            raise exception 'New requests must start as Draft'
                using errcode = '23514';
        end if;

        return new;
    end if;

    if new.id is distinct from old.id
        or new.created_by is distinct from old.created_by
        or new.created_at is distinct from old.created_at
        or new.title is distinct from old.title
        or new.description is distinct from old.description then
        raise exception 'Request fields cannot be modified'
            using errcode = '42501';
    end if;

    if old.status = new.status then
        raise exception 'Request already has this status'
            using errcode = '23514';
    end if;

    if actor_role = 'Creator' then
        if old.created_by <> auth.uid() then
            raise exception 'You do not own this request'
                using errcode = '42501';
        end if;

        if not (
            (old.status = 'Draft'
                and new.status = 'Submitted')
            or
            (old.status in ('Draft', 'Submitted')
                and new.status = 'Cancelled')
        ) then
            raise exception 'Invalid creator status transition'
                using errcode = '23514';
        end if;

    elsif actor_role = 'Reviewer' then
        if not (
            old.status = 'Submitted'
            and new.status in ('Approved', 'Rejected')
        ) then
            raise exception 'Invalid reviewer status transition'
                using errcode = '23514';
        end if;

    else
        raise exception 'Unauthorized role'
            using errcode = '42501';
    end if;

    new.updated_at := now();

    return new;
end;
$$;

create trigger enforce_request_workflow_trigger
before insert or update on public.requests
for each row
execute function public.enforce_request_workflow();

create function public.log_request_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if tg_op = 'INSERT' then
        insert into public.request_history (
            request_id,
            actor_id,
            from_status,
            to_status
        )
        values (
            new.id,
            auth.uid(),
            null,
            new.status
        );
    else
        insert into public.request_history (
            request_id,
            actor_id,
            from_status,
            to_status
        )
        values (
            new.id,
            auth.uid(),
            old.status,
            new.status
        );
    end if;

    return new;
end;
$$;

create trigger log_request_history_trigger
after insert or update on public.requests
for each row
execute function public.log_request_history();

alter table public.profiles enable row level security;
alter table public.requests enable row level security;
alter table public.request_history enable row level security;

revoke all on public.profiles
    from public, anon, authenticated;

revoke all on public.requests
    from public, anon, authenticated;

revoke all on public.request_history
    from public, anon, authenticated;

grant usage on schema public to authenticated;

grant select on public.profiles to authenticated;

grant select on public.requests to authenticated;

grant insert (title, description, created_by)
    on public.requests to authenticated;

grant update (status)
    on public.requests to authenticated;

grant select on public.request_history to authenticated;

revoke all on function public.get_my_role()
    from public, anon;

grant execute on function public.get_my_role()
    to authenticated;

revoke all on function public.handle_new_user()
    from public, anon, authenticated;

revoke all on function public.log_request_history()
    from public, anon, authenticated;

create policy profiles_select_policy
on public.profiles
for select
to authenticated
using (id = auth.uid());

create policy requests_select_policy
on public.requests
for select
to authenticated
using (
    created_by = auth.uid()
    or (
        public.get_my_role() = 'Reviewer'
        and status <> 'Draft'
    )
);

create policy requests_insert_policy
on public.requests
for insert
to authenticated
with check (
    public.get_my_role() = 'Creator'
    and created_by = auth.uid()
    and status = 'Draft'
);

create policy requests_update_policy
on public.requests
for update
to authenticated
using (
    (
        public.get_my_role() = 'Creator'
        and created_by = auth.uid()
        and status in ('Draft', 'Submitted')
    )
    or (
        public.get_my_role() = 'Reviewer'
        and status = 'Submitted'
    )
)
with check (
    (
        public.get_my_role() = 'Creator'
        and created_by = auth.uid()
        and status in ('Submitted', 'Cancelled')
    )
    or (
        public.get_my_role() = 'Reviewer'
        and status in ('Approved', 'Rejected')
    )
);

create policy history_select_policy
on public.request_history
for select
to authenticated
using (
    exists (
        select 1
        from public.requests r
        where r.id = request_history.request_id
    )
);

commit;
