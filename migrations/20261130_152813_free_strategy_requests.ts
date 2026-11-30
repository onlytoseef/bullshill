import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE public.enum_contact_submissions_request_type AS ENUM ('contact', 'free-strategy');
    CREATE TYPE public.enum_contact_submissions_source AS ENUM ('contact-page', 'footer');

    ALTER TABLE public.contact_submissions
      ADD COLUMN request_type public.enum_contact_submissions_request_type DEFAULT 'contact' NOT NULL,
      ADD COLUMN source public.enum_contact_submissions_source DEFAULT 'contact-page' NOT NULL;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE public.contact_submissions DROP COLUMN request_type, DROP COLUMN source;
    DROP TYPE public.enum_contact_submissions_request_type;
    DROP TYPE public.enum_contact_submissions_source;
  `);
}
