# Your submission guide (do not submit this file; it is for you)

Rule from the assignment: **you must understand every line you submit.** The interview asks you to explain
and change your code live. Spend your time on steps 2 and 6; they matter most.

## Step 1. Get it running (10 min)

Check `node -v`: you need **v22.13 or newer** (get Node 24 LTS from nodejs.org if not).

```bash
cd eventhub
npm install
cp .env.example .env
npm run seed && npm start        # open http://localhost:3000
npm test                         # all 9 should pass
```

Log in as `demo@example.com` / `Demo@12345` and click through everything once.

## Step 2. Read the code in this order (2-3 hours)

1. `src/db.js`: the schema. Be able to draw the ER diagram from memory.
2. `server.js`: middleware order, CSP, the Origin check, flash cookie.
3. `src/middleware/auth.js` and `src/routes/auth.js`: signup, bcrypt, JWT cookie, why httpOnly + SameSite.
4. `src/routes/org.js`: **the isolation rule** (`router.param('id')`). This is the #1 interview question.
5. `src/lib/events.js`: `registrationState` (when is registration open) and `registerTx` (atomic seat check).
6. `src/lib/pageSchema.js` and `public/js/page-builder.js`: how the builder works.
7. `src/lib/formFields.js`: builder-side definitions and server-side submission validation.
8. `views/public/event.ejs`: how the page renders from the JSON.
9. `tests/smoke.test.js`: what is proven by tests.

## Step 3. Make it yours (1-2 hours)

- Change the accent color, app name ("EventHub") and demo event to something of your own.
- Add one small feature yourself so you have written real code in it. Easy ideas: a phone-length rule,
  a "Contact" field on the event card, a 4th template, a "Copy link" button on the dashboard.
- Put your own name in the README footer.

## Step 4. Git, with a real history (the assignment reads it)

Commit **as you actually work**, small and meaningful. Do not squash everything into one commit. Suggested
grouping while you re-read and tweak the code:

```bash
git init && git branch -M main
git add package.json .gitignore .env.example && git commit -m "chore: project setup"
git add src/db.js src/config.js && git commit -m "feat: database schema and config"
git add src/middleware src/routes/auth.js views/auth views/partials public/css/app.css public/js/app.js && git commit -m "feat: organization signup, login and layout"
git add src/lib src/routes/org*.js views/org && git commit -m "feat: dashboard, events and organizer routes"
git add public/js views/org/page-builder.ejs views/org/form-builder.ejs views/org/tickets.ejs && git commit -m "feat: landing page, form and ticket builders"
git add src/routes/public.js views/public public/css/landing.css && git commit -m "feat: public landing page and registration"
git add src/routes/admin.js views/admin && git commit -m "feat: admin panel"
git add tests scripts && git commit -m "test: end-to-end tests and seed data"
git add README.md && git commit -m "docs: README"
```

Then keep committing real changes from step 3. Check `git status`: **`.env` must not appear.**

## Step 5. Publish and deploy

1. Create a GitHub repo, `git remote add origin ... && git push -u origin main`.
   (Private repo? give the reviewer's GitHub ID access, as in the email.)
2. Deploy on Render following the README section. Open the live link, log in with the seed account, register once.
3. Put the live URL and the test credentials at the top of your README.

## Step 6. Demo video (3-5 min). Follow this script

1. Sign up a new organization (30 s) -> dashboard.
2. Create event (step 1 of 5), mention the guided flow.
3. Landing page builder: switch template, change colors, edit sections, reorder, upload a banner, **Preview**.
4. Form builder: quick-add fields, make one required, add a dropdown with options.
5. Tickets: General / Student Pass / VIP, set a small cap (e.g. 3), set the closing date.
6. Publish -> copy public link -> open it in a private window.
7. Register as a visitor; show confirmation page, the QR ticket and the (logged) email.
8. Try to exceed capacity to show "sold out".
9. Participants: search, filter, details, **Export CSV**. Then show the admin panel for 15 s.
10. Say one sentence about security: "every organizer route is scoped to the logged-in org on the server".

## Step 7. Submit

README complete (test credentials in it), repo link, live link, video link, through the form in the email,
**before the deadline** (3 days from receiving the assignment).

## Step 8. Interview prep: questions you will likely get

- *How do you stop one organization from seeing another's events?* -> `router.param('id')` scoping + tests.
- *How do you prevent two people from taking the last seat?* -> `registerTx`: one transaction re-checks state and
  inserts; SQLite is synchronous; `UNIQUE(event_id, email)` backs it up.
- *Why SQLite? Why JSON for sections?* -> see README design notes.
- *What happens to old registrations if the organizer deletes a form field?* -> label snapshot in `data_json`.
- *Where is XSS prevented?* -> EJS escaping, safe URL filter, CSP with no inline scripts, `safeJson`.
- *Why cookies instead of localStorage tokens?* -> httpOnly: JavaScript (and XSS) cannot read it.
- *What would you change for production scale?* -> PostgreSQL, S3/Cloudinary uploads, queue for email, Redis sessions
  and rate limits, drag-and-drop builder.
- *Live change requests (practice these):* add a field type (e.g. "url"), add a new section type, change the
  capacity rule, add a column to the CSV, add a filter to participants.

Honest tip: if you cannot explain a file, delete the feature rather than submit code you cannot defend.
A smaller app you understand beats a bigger one you do not.
