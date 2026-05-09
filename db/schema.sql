-- 天理教AI大辞典 MVP 初期DBスキーマ
-- Target: PostgreSQL + pgvector

create extension if not exists vector;
create extension if not exists pgcrypto;

create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('scripture', 'official_material', 'publication', 'internal_note')),
  edition text,
  publisher text,
  copyright_status text not null check (copyright_status in ('unconfirmed', 'permitted', 'restricted', 'public')),
  citation_policy text not null check (citation_policy in ('none', 'summary_only', 'short_quote', 'full_quote')),
  source_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table source_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  location_label text not null,
  text text not null,
  normalized_text text not null,
  summary text,
  keywords text[] not null default '{}',
  audience_levels text[] not null default '{}',
  risk_tags text[] not null default '{}',
  embedding vector,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table glossary_terms (
  id uuid primary key default gen_random_uuid(),
  canonical text not null unique,
  aliases text[] not null default '{}',
  believer_description text not null,
  non_believer_description text not null,
  usage_notes text,
  forbidden_rephrasings text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table glossary_term_sources (
  id uuid primary key default gen_random_uuid(),
  glossary_term_id uuid not null references glossary_terms(id) on delete cascade,
  source_chunk_id uuid not null references source_chunks(id) on delete cascade,
  usage_note text,
  unique (glossary_term_id, source_chunk_id)
);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  anonymous_session_id text,
  mode text not null check (mode in ('believer', 'non_believer', 'church_staff')),
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  safety_flags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table message_citations (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  source_chunk_id uuid not null references source_chunks(id) on delete restrict,
  usage_note text,
  display_order integer not null default 0,
  unique (message_id, source_chunk_id)
);

create table answer_audit_logs (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  user_message_id uuid not null references messages(id) on delete cascade,
  assistant_message_id uuid references messages(id) on delete set null,
  mode text not null check (mode in ('believer', 'non_believer', 'church_staff')),
  normalized_question text not null,
  retrieved_chunk_ids uuid[] not null default '{}',
  selected_chunk_ids uuid[] not null default '{}',
  retrieval_scores jsonb not null default '[]'::jsonb,
  prompt_version text not null,
  model_name text not null,
  answer_status text not null check (answer_status in ('answered', 'insufficient_sources', 'blocked_high_risk', 'error')),
  blocked boolean not null default false,
  block_reason text,
  reviewer_status text not null default 'unreviewed' check (reviewer_status in ('unreviewed', 'approved', 'needs_fix', 'blocked_pattern')),
  reviewer_notes text,
  created_at timestamptz not null default now()
);

create index documents_category_idx on documents(category);
create index documents_copyright_status_idx on documents(copyright_status);

create index source_chunks_document_id_idx on source_chunks(document_id);
create index source_chunks_is_active_idx on source_chunks(is_active);
create index source_chunks_keywords_idx on source_chunks using gin(keywords);
create index source_chunks_audience_levels_idx on source_chunks using gin(audience_levels);
create index source_chunks_risk_tags_idx on source_chunks using gin(risk_tags);
create index source_chunks_normalized_text_idx on source_chunks using gin(to_tsvector('simple', normalized_text));

-- embedding次元数は利用する埋め込みモデルに合わせて、実装時に vector(1536) などへ固定する。
-- create index source_chunks_embedding_idx on source_chunks using ivfflat (embedding vector_cosine_ops);

create index glossary_terms_aliases_idx on glossary_terms using gin(aliases);
create index glossary_terms_is_active_idx on glossary_terms(is_active);

create index conversations_session_idx on conversations(anonymous_session_id);
create index conversations_updated_at_idx on conversations(updated_at);

create index messages_conversation_created_idx on messages(conversation_id, created_at);

create index message_citations_message_id_idx on message_citations(message_id);
create index message_citations_source_chunk_id_idx on message_citations(source_chunk_id);

create index answer_audit_logs_created_at_idx on answer_audit_logs(created_at);
create index answer_audit_logs_answer_status_idx on answer_audit_logs(answer_status);
create index answer_audit_logs_reviewer_status_idx on answer_audit_logs(reviewer_status);
