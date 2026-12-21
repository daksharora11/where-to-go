# What's the Vibe (GTA going-out app, Phase 1)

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

## Live tracker, sample data and AI

**Turn on live voting.** Run `supabase/phase2.sql` once in the SQL Editor. Reports count for one hour, one per person per place every 15 minutes, and nobody can see who voted.

**Sample data.** Parties, outlet conditions, price ranges and some comments are invented and marked "Sample". Mall names are real, the figures are not. Real reports replace sample numbers. Before you share the app publicly, add a GitHub variable `NEXT_PUBLIC_DEMO` with the value `off` and run the publish workflow again. While sample data is on, the site asks search engines not to list it.

**Real AI planner (optional, costs money).** The built-in matcher needs nothing. For the "Ask AI" button:
1. Create an API key at console.anthropic.com and set a spending limit there.
2. In Supabase open **Edge Functions**, create a function named `plan`, paste `supabase/functions/plan/index.ts`, and deploy.
3. Add the secret `ANTHROPIC_API_KEY`. Never put it in GitHub or the app.

Each signed-in user gets 10 AI plans a day, and the whole app stops at 200.

## Polls, updates, rare deals and the busy map

Run `supabase/phase3.sql` once in the SQL Editor to turn on posting.

- **Polls** last 12 hours, **updates** 6 hours, **deals** 3 days.
- Daily limits per person: 3 polls, 10 updates, 5 deals. Links are blocked.
- Anything reported by 3 people is hidden. To remove something yourself, delete the row in the Supabase Table Editor.
- A deal counts as confirmed once 3 other people say they saw it. The "rare" cut-offs per store are in `lib/buzz.ts` and are judgement calls you can change.
- The map uses free OpenFreeMap tiles (no key). Mall positions come from OpenStreetMap.

Public posts are your responsibility as the app owner, so check them now and then.

## Plan voting, weather and commute rules

Run `supabase/phase4.sql` once to turn on group voting and "closed early" reports on venue pages.

- **Weather** comes from Open-Meteo (free, no key). Bad weather means feels-like below -10°C, snow, freezing rain, rain or storms, and it ticks Indoors only for the user. Thresholds are in `lib/weather.ts`.
- **Rush hour** (weekdays 7 to 9:30 a.m. and 3:30 to 7 p.m.) adds 50% to drives between cities. It is a rule of thumb, not live traffic. Late-night plans stay in or near the starting city.
- **Subway tags** are only on Yorkdale and Eaton Centre for now. Add others once you have checked them.
- **Group links** work for 24 hours. Anyone with the link can vote without signing in, once per browser.
- Venue opening hours are not tracked. People report "closed early" instead.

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
- Real events can be added on the Admin page with a date. They get the same live voting.

Not built yet: saved plans, push alerts, party ideas board, venue profiles, password reset.

## Real venues from OpenStreetMap

1. On GitHub open **Actions**, choose **Fetch real venues**, click **Run workflow**.
2. When it finishes, download `venues-osm-sql` from the run's Artifacts and unzip it.
3. Paste `venues-osm.sql` into the Supabase SQL editor and run it once.
4. Every place arrives **hidden**. Open Admin, check each against its source link, and set the good ones to **live**.

Safe to run again: a place already in the table (same name and city) is skipped. Data © OpenStreetMap contributors (ODbL), so keep the credit if you show it. `node scripts/osm-import.mjs --fixture file.json` tests the converter offline.

## Weather on the Plan page

The Plan page reads Open-Meteo's hourly forecast for the hour of the "When" choice (2 pm, 7 pm or 11 pm, today if it hasn't passed, otherwise tomorrow). Feels-like of -10 or colder, snow, freezing rain, rain, storms, gusts of 60 km/h or more, or a 70% or higher chance of precipitation turns on Indoors only. Environment Canada alerts are not wired in yet.

## Ticketmaster events

1. Get a free key at developer.ticketmaster.com (My Apps, Consumer Key).
2. On GitHub: Settings, Secrets and variables, Actions, New repository secret, named `TICKETMASTER_API_KEY`.
3. Actions tab, **Fetch Ticketmaster events**, Run workflow. Download `events-tm-sql` and run the file in the Supabase SQL editor.

Concerts, sports and theatre in Toronto, Mississauga, Brampton and Vaughan for the next 60 days, each linking to Ticketmaster. Events arrive live. Re-running adds only new ones. Past events drop out of Explore on their own. Club nights from smaller promoters are not on Ticketmaster.

## Parties by music genre

`supabase/parties-2026-12.sql` holds 69 real GTA parties from Dec 19 2026 to Jan 18 2027, each linked to its ticket page. Run it once in the Supabase SQL editor (it adds a `music` column first). Explore then shows a Music filter: Afrobeats, Bollywood & Punjabi, Techno, House, Hip hop & R&B, Latin, Dancehall & Caribbean, Electronic, Open format. Parties are 19+ only, so they stay hidden until the visitor confirms 19+. Details change, so every row carries its source link and a checked date.

## Post your party (phase5.sql)
Run `supabase/phase5.sql` once in the Supabase SQL editor. It adds the music column (if missing), a `post_party` function and a rule that hides a member-posted party after 3 different people report it.
Signed-in people then see a "Post your party" link on Explore. Posts go live right away, marked "Posted by a member, not verified", 19+ only, 3 posts a day, dates within 90 days, no links in text. Only the checked function can add a listing, so nobody can bypass the rules. Poster ids are never public.

## Admin: publish hidden places
Admin now has a "Publish hidden places" box. One button makes live the hidden imports that have a street address and their own website. Another makes every hidden listing live. Both ask you to confirm first.

## Neighbourhoods, pictures and sample data

- **Neighbourhoods:** `lib/localities.ts` places each venue in a named area (Square One, Kensington Market, Yorkdale and so on) from its street address and name. It is rule based, so a few places can land in the wrong area, and places with no address show under "More in {city}". Fix a rule by editing that file.
- **Pictures:** `lib/art.tsx` draws an illustrated cover for every place, party and neighbourhood. These are drawings, not photos, so there are no copyright issues. Real photos can replace them later.
- **Sample reviews and ratings:** `lib/reviews.ts` makes up ratings and reviews so the app looks lived in. Each one carries a dashed "Sample" tag. Real ratings always win over sample ones. To remove all sample content, set the GitHub variable `NEXT_PUBLIC_DEMO` to `off` and redeploy. Do this before a public launch.
