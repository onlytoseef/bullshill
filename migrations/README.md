# Server database migrations

Deploy the project, including `scripts/` and `migrations/`, and install its dependencies.
Set `DATABASE_URI` to the server's PostgreSQL database in the environment or a root
`.env.production.local` file. Run from the project root:

```sh
NODE_ENV=production npm run db:migrate
```

This creates the initial CMS and contact submissions tables if needed, then adds
the request type and source fields used by the footer form. Existing submissions
are classified as **Contact** requests from the **Contact Page**. The script
records applied migrations so it can be rerun safely.

For a database that already has the initial CMS tables, the standalone SQL file
can also be run using PostgreSQL's `psql` client:

```sh
psql "$DATABASE_URI" -v ON_ERROR_STOP=1 -f migrations/002_contact_submissions.sql
psql "$DATABASE_URI" -v ON_ERROR_STOP=1 -f migrations/003_free_strategy_requests.sql
```

The `psql` command requires `DATABASE_URI` to be exported in the shell; it does not
load Next.js `.env` files. Each SQL file runs atomically and skips an already
recorded migration. A conflicting, unrecorded schema causes an error
without deleting any existing data.

Restart the deployed application after deploying the updated code. Sign in at
`/admin` and open **Contact submissions** to view contact inquiries and free
strategy requests.
