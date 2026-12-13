# Where to go, GTA (Phase 1)

A phone-friendly web app: listings, filters, quick picks, ratings, a rule-based hangout planner and an owner admin page.
The name is a placeholder. Change it in `app/layout.tsx` once you pick one.

## Set it up from GitHub (nothing to install)

**1. Create a free Supabase project** at supabase.com (Canada region if offered).
- Open **SQL Editor**, paste all of `supabase/schema.sql`, press Run.
- Then paste all of `supabase/seed.sql` and Run. This adds 18 starter venues.
- For testing, turn off **Confirm email** in the Authentication settings for the Email provider. Turn it back on before launch.

**2. Give GitHub the two connection values.** In Supabase press **Connect** and copy the Project URL and the publishable key (it starts `sb_publishable_`). In this repository go to **Settings > Secrets and variables > Actions > Variables** and add:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never add the secret key.

**3. Turn on publishing.** Go to **Settings > Pages** and set Source to **GitHub Actions**. Then open the **Actions** tab, choose **Publish to GitHub Pages** and press **Run workflow**. The app's address appears on that run when it finishes.

**4. Make yourself the owner.** Create your account in the app, then in the Supabase SQL Editor run this with your email:

    insert into public.admins select id from auth.users where email = 'you@example.com';

Refresh, open Profile, and the Admin page link appears.

After this, every change to the `main` branch publishes by itself.

GitHub Pages is fine for testing, but GitHub does not allow it to run an online business or a commercial software service. Move to another host before you charge anyone or sell placements.

To run it on your own computer instead: install Node.js 20.9 or newer, copy `.env.example` to `.env.local`, fill it in, then run `npm install` and `npm run dev`.

## Before you launch

- [ ] Check every venue in `venues-to-verify.csv` against its source. Fix or hide anything wrong on the Admin page.
- [ ] Set up your own email sender (custom SMTP) in Supabase. The built-in one only emails your project team and is heavily limited.
- [ ] Turn **Confirm email** back on.
- [ ] Add password reset (not built yet).
- [ ] Write a short privacy notice and terms, and add a way for people to ask you to delete their account.

## How it behaves

- Scores stay hidden until 5 different people rate a place. Newer visits count more.
- Comments are stored privately. View them in Supabase under Table Editor, `ratings`.
- Travel times and the travel cost in the planner are rough estimates. There is no live map, traffic or hours data.
- Where a venue has no listed price, the planner budgets a guess and says so.
- The 19+ check is self-declared. It is not identity verification.
- Mood and "good for" tags on the starter venues are my judgment calls. Edit them freely.
- There are no events yet. Add them on the Admin page with a date.

Not in Phase 1: sales and mall pages, saved plans, personalisation, live crowd and parking reports, AI planner.
