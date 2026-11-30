-- Run against the PostgreSQL database used by DATABASE_URI.
-- Requires the contact submissions migration. Safe to run again.
DO $migration$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('bullshill-cms-migration'));

  IF to_regclass('public.payload_migrations') IS NULL
     OR to_regclass('public.contact_submissions') IS NULL THEN
    RAISE EXCEPTION 'Contact submissions tables are missing. Run npm run db:migrate first.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.payload_migrations
    WHERE name = '20261130_152813_free_strategy_requests'
  ) THEN
    RETURN;
  END IF;

  CREATE TYPE public.enum_contact_submissions_request_type AS ENUM ('contact', 'free-strategy');
  CREATE TYPE public.enum_contact_submissions_source AS ENUM ('contact-page', 'footer');

  ALTER TABLE public.contact_submissions
    ADD COLUMN request_type public.enum_contact_submissions_request_type DEFAULT 'contact' NOT NULL,
    ADD COLUMN source public.enum_contact_submissions_source DEFAULT 'contact-page' NOT NULL;

  INSERT INTO public.payload_migrations (name, batch)
    SELECT '20261130_152813_free_strategy_requests', COALESCE(MAX(batch), 0) + 1
    FROM public.payload_migrations;
END
$migration$;
