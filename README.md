# The Microsoft Brief

## SatishPaul variant in this repo

This working copy is customized for four service-line editions:

- Tax
- Audit
- Advisory
- IT Consulting

Power Platform integration points are wired through:

- `assets/js/site-config.js`
- `assets/js/powerplatform-subscriptions.js`

Subscriptions are currently unavailable: the earlier HTTP flow acknowledged requests without saving them. The public configuration intentionally has no endpoints; a working, policy-approved service must be deployed and verified before enabling signup, preferences, unsubscribe, or email delivery.

The frontend supports these configuration fields:

- `subscribeFlowUrl`
- `preferencesFlowUrl`
- `unsubscribeFlowUrl`

Use `enableEmailFallback: false` (default) to keep subscription online-only and prevent mail app popups.
Do not put signed Power Automate callback URLs or other secrets in this public repository or browser-delivered configuration. A public subscription service needs a policy-approved server-side integration, address verification, secure preference links, abuse protection, and tested delivery and unsubscribe handling.

Expected JSON payload from website forms:

```json
{
  "formType": "subscribe|preferences|unsubscribe",
  "email": "name@company.com",
  "industries": ["Tax", "Audit", "Advisory", "IT Consulting"],
  "token": "",
  "source": "website",
  "timestampUtc": "2026-11-23T12:00:00.000Z"
}
```

Recommended Power Platform backend:

1. Dataverse table for subscribers (email, editions, status, token, consent timestamps).
2. Power Automate flow for each action (subscribe, update preferences, unsubscribe).
3. Scheduled digest flow to segment by edition and send email.

Daily auto-update and calendar view:

1. `npm run daily:update` scans the official Microsoft RSS feeds listed on the landing page, including Power Platform and Dynamics 365, tags relevance for Tax/Audit/Advisory/IT Consulting, and writes `data/daily-articles.json`. It accepts feed entries published in the last 12 calendar months; feeds may expose only recent entries, so this is not a complete historical backfill. Invalid publication dates are skipped for newly fetched items.
2. `.github/workflows/daily-tax-audit-it-update.yml` runs this job daily and commits refreshed data.
3. `events/#explore` starts with service-line and product choices and filters the deduplicated archive by original publication date. The date is not the scan date. Product and service-line tags are keyword-based and may be incomplete or inaccurate.
4. The "Detailed industry analyzed only" filter finds source-researched analyses for selected updates and guidance. Each researched guide contains a feature-specific fictional example, proposed workflow, controls, a pre-calculated illustrative value model and evaluation steps; these assumptions are not measured customer outcomes or ROI. Depth and media still vary. The Tax guide includes its own sample demonstration; Expense Agent and Copilot for Finance link Microsoft videos. Storage Actions, Content Understanding and Link to Fabric also link Microsoft product demonstrations, explicitly described as general demonstrations rather than footage of all the new features. The Databricks gateway guide links independent technical training, not our own or a verified live product demo. Do not claim the remaining guides have recordings. Analyses appear only while their source announcements are in the archive; content is maintained in `assets/js/announcement-detail.js` and identified in `announcement-data.js`. Other pages are automated briefings, not individually researched guides. The Tax source supplies only a month, so it appears in the all-dates and matching month views while its publication month overlaps the 12-month scan window, not on a fabricated day.
5. On a successful scan, snapshots and dated articles older than 12 calendar months are removed from the current archive. Undated existing articles are preserved. The archive contains only items captured by the feeds, not every Microsoft announcement. If all feeds fail, the update fails without overwriting or pruning the archive; partial failures are identified in the landing page. Git history retains older revisions, so this does not reclaim their repository storage.
6. Release-stage filters use explicit title signals only. "Everything else" means the title does not identify a clear stage; it is not a verified status. Titles can describe more than one feature or an outdated stage. Always verify status and availability in the original source. Public roadmap and release-plan pages are linked for research but are not automatically ingested.
7. `node scripts/daily-tax-audit-it-update.js --backfill` attempts to retrieve paginated history for the Microsoft 365, Azure, Dynamics 365, Power Platform and Security blogs. Other feeds are scanned only at their current page. Feed pagination and publication dates can be incomplete or out of order, so this is not a guarantee of exhaustive coverage. Failed sources are reported and their existing archived articles are retained.
8. New daily snapshots contain only new or changed records compared with earlier snapshots, reducing repeated storage. Existing historical snapshots are preserved until they expire.
9. The explorer shows matching results out of the full archive total. Month selection includes month-only items; exact-day and recent-period selections exclude them. The recent 30- and 90-day windows end on the latest feed scan date, inclusive.

**What's new from Microsoft, and why it matters to you.** A free, five-minute weekly digest of *public* Microsoft updates, curated by industry: what's new and why it matters, in five minutes or less.

- **Subscribe:** open the home page, pick your industry edition, and send the pre-filled email from your work address.
- **Past issues:** [issues/](issues/) lists every edition, searchable.

All content is publicly available from Microsoft. Subscribers opt in with their work email and can reply STOP at any time.

---

## How we built this with Microsoft Copilot Cowork

This site and the weekly email are produced by a small team of AI agents in **Microsoft Copilot Cowork**, with a person reviewing every issue before it goes out. It replaces a manual process (finding updates, writing summaries, tailoring by industry, tracking who's interested) with one that runs itself each week.

| Agent | What it does | When |
|---|---|---|
| 🔎 Scout | Finds public updates: Microsoft Learn, official blogs and YouTube channels, Microsoft Inside Track, customer stories, events | Daily |
| ✍️ Editor | Writes each story **once**, short and scannable: what's new, why it matters, what to do | Weekly |
| 📅 Events | Collects big events, local events by city, and webinars | Weekly |
| 🧩 Composer | Builds each industry edition from the tagged stories and publishes it here | Weekly |
| 📬 Mailer | Sends a short personal email per subscriber with a link to the full issue (test first, then a human says "go") | Tuesday |
| 📥 Inbox | Handles Subscribe, Join (forwarded), Preferences and STOP replies | Continuous |
| 📊 Analyst | Reports subscribers, engagement and referrals by edition | Friday |

**Why it stays simple and low-cost**
- Stories are written once and tagged. Only the one-line "Why it matters" changes per industry.
- Editions with no subscribers are skipped.
- Subscribing is just an email from a work address. That verifies the address with no forms, passwords or databases to secure.
- Forwarding is built in: "Forwarded to you? Join The Brief" lets readers bring in peers, and Microsoft specialists can share it with their customers.

**Build your own.** Create a Cowork skill that describes your sources, audience, taxonomy and templates; let agents do the gathering, writing and sending; keep a human approval step before anything goes out.

## Repository layout

```
index.html                 Home page and subscribe
issues/index.html          Searchable archive (reads issues/issues.json)
issues/issues.json         Generated issues manifest (one entry per issue) — never hand-edit
issues/YYYY-MM-DD-<edition>-NNN.html   Full issues
brief/latest/              "This week" (All Industries) — generated
<edition>/latest/          "This week" per industry edition — generated
preview/<edition>.html     Sample-issue snapshots used by the homepage edition picker — generated
scripts/build-issues-manifest.js   Regenerates issues/issues.json
scripts/build-brief-latest.js      Regenerates brief/latest/, preview/*.html
scripts/check-staleness.js         Fails if the newest issue is >8 days old
.github/workflows/brief-latest.yml GitHub Actions workflow (see below)
```

## Publishing a new issue

1. Add the issue page(s) to `issues/` using the naming pattern above (one file per edition per send).
2. Commit and push to `main`.
3. **"This week" updates itself** (P39): a GitHub Actions workflow (`.github/workflows/brief-latest.yml`)
   runs on every push to `main` and once a day at 06:00 ET, and:
   - Regenerates `issues/issues.json` from the issue files (never hand-edited).
   - Regenerates `brief/latest/` to show the newest All Industries issue — or, if the newest send
     date has no All Industries issue, a "Choose your edition" list of that week's issues instead of
     an older issue.
   - Regenerates every `<edition>/latest/` to the newest issue for that edition.
   - Regenerates `preview/<edition>.html` (the homepage edition-picker samples) from the newest issue.
   - Fixes the "LATEST" tag in the archive to the newest issue per edition.
   - Runs a staleness check that **fails the workflow** (keeping the previously published site live)
     if `/brief/latest/` would be more than 8 days older than the newest issue in the manifest — so a
     stale or half-built "This week" is never silently published.
   - Commits the regenerated files back to `main` if anything changed.
4. To run the rebuild locally instead of waiting for Actions: `npm run rebuild` (runs the manifest
   build, the latest/preview rebuild, then the staleness check, in that order).
5. After sending a weekly issue, confirm `/brief/latest/` shows the new date with a fresh (not
   cached) page load before telling subscribers it's live.

**Never hand-edit** `issues/issues.json`, `brief/latest/index.html`, `<edition>/latest/index.html` or
`preview/*.html` — they are generated and will be overwritten by the next workflow run or local
`npm run rebuild`. Only the issue files themselves and `scripts/*.js` are hand-maintained.

---

*Made with Microsoft Copilot Cowork + Power Platform. Curated by Nick Fratello, Microsoft ([Connect on LinkedIn](https://www.linkedin.com/in/nickfratello)). Microsoft Corporation, One Microsoft Way, Redmond, WA 98052. [Privacy](https://privacy.microsoft.com/privacystatement)*
