-- Public catalog data for the JavaScript OOP beginner course.
-- The course and topic seed rows are upserted by slug when reused as a seed script.
create table if not exists public.learning_courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  language text not null default 'Hindi',
  price_inr numeric(10, 2) not null check (price_inr >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learning_course_topics (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.learning_courses(id) on delete cascade,
  slug text not null,
  position smallint not null check (position > 0),
  title text not null,
  summary text not null,
  created_at timestamptz not null default now(),
  unique (course_id, slug),
  unique (course_id, position)
);

alter table public.learning_courses enable row level security;
alter table public.learning_course_topics enable row level security;

create policy "Anyone can read published learning courses"
  on public.learning_courses
  for select
  to anon, authenticated
  using (is_published);

create policy "Anyone can read topics for published courses"
  on public.learning_course_topics
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.learning_courses as course
      where course.id = learning_course_topics.course_id
        and course.is_published
    )
  );

grant select on public.learning_courses to anon, authenticated;
grant select on public.learning_course_topics to anon, authenticated;

insert into public.learning_courses
  (slug, title, description, language, price_inr, is_published)
values
  (
    'javascript-oop',
    'JavaScript OOP: Beginner Course',
    'Learn objects, classes, encapsulation, inheritance, prototypes, and composition through beginner-friendly Hindi explanations and JavaScript examples.',
    'Hindi',
    199.00,
    true
  )
on conflict (slug) do update
set title = excluded.title,
    description = excluded.description,
    language = excluded.language,
    price_inr = excluded.price_inr,
    is_published = excluded.is_published,
    updated_at = now();

insert into public.learning_course_topics (course_id, slug, position, title, summary)
select course.id, topic.slug, topic.position, topic.title, topic.summary
from public.learning_courses as course
cross join (
  values
    (1, 'objects-properties-methods', 'Objects, properties & methods', 'Keep related data and behavior together. Read properties, call methods, and follow what this refers to.'),
    (2, 'classes-and-instances', 'Classes & instances', 'Use a class as a reusable shape, then create independent objects with new.'),
    (3, 'constructors-and-this', 'Constructors & this', 'Initialize each instance and understand how the current object is available inside a method.'),
    (4, 'encapsulation-private-fields', 'Encapsulation & private fields', 'Keep internal state behind a class boundary with fields such as #balance.'),
    (5, 'inheritance-extends-super', 'Inheritance with extends & super', 'Build a specialized class on a base class and reuse its setup and behavior.'),
    (6, 'overriding-and-polymorphism', 'Overriding & polymorphism', 'Give related objects a shared interface while each provides its own implementation.'),
    (7, 'prototype-chain', 'Prototype chain', 'Trace how JavaScript looks up properties and methods through prototype links.'),
    (8, 'composition-mini-project', 'Composition & a mini project', 'Combine focused behaviors and choose a design that stays easy to change.')
) as topic(position, slug, title, summary)
where course.slug = 'javascript-oop'
on conflict (course_id, slug) do update
set position = excluded.position,
    title = excluded.title,
    summary = excluded.summary;
