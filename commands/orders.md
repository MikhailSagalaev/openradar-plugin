---
name: orders
description: Show the freshest openradar orders and jobs for a query
---

Use the `search-orders` skill. Query: $ARGUMENTS

Turn the query into filters before searching: `type` (job or gig), `market`
(`ru` for Russian-language requests, `intl` otherwise, omit when unclear),
`workplace` (`remote`/`hybrid`/`onsite`) or `remote: true`, `direction`, `grade`,
`occupation_code` (ISCO-08, if role taxonomy applies), `skills` for a named stack,
`since` (`"24h"` for "today", `"7d"` for "this week") and `min_budget_rub` for a
stated minimum pay.

Run MCP `search_leads` when connected (default `sort: "new"`, `limit: 10`; use
`sort: "relevance"` for rich keyword queries); if the page is thin, read one more
page with `offset: <next_offset>` rather than raising the limit. Without MCP, call
`GET https://openradar.fun/v2/feed` (or `GET https://openradar.fun/api/leads`) with
matching parameters.

Present the results as a table: title, budget (with currency, or "—"), where
(remote or city), age, link. Open `get_lead_details` only for shortlisted leads the
user picks. Note the viewer's tier honestly: guests see a delayed feed and no
contacts. End with the RSS of the same query
(`https://openradar.fun/feed.rss?q=<query>`), or offer `/xray <company>` for direct
team outreach and `/subscribe <query>` for Telegram alerts.
