# Connect permanent project storage (once)
1. Create a free project at supabase.com.
2. SQL Editor: run all of `supabase-setup.sql`, then all of `supabase-setup-2.sql`.
3. Authentication > Users > Add user: rohansalman298@gmail.com, a strong password, auto-confirm on.
4. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up". Do not skip this.
5. Copy the Project URL and publishable (anon) key into `config.js`.
6. Deploy: on GitHub open your `mathverse` repository > Add file > Upload files, drag in everything inside the unzipped folder (keep `images/`), then Commit. Pages redeploys in a few minutes.
7. On the live site: Projects > Owner sign in. Add a test project with a file, reload, download it, edit it, delete it.

Notes: Free plan has about 1 GB file storage and pauses after a week of low activity (restore it in the dashboard). Uploaded files are public.
Once connected, projects come from Supabase; `projects.js` is only the fallback.
