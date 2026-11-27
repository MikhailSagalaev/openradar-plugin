---
name: subscribe
description: Subscribe to openradar saved search alerts via Telegram or check existing subscriptions
---

Use the `search-orders` skill. Request: $ARGUMENTS

1. If the user asks to view current alerts, call `list_saved_searches()` first.
2. To create a new saved search alert, map the request into `save_search` filters:
   `query`, `type` (`job` | `gig`), `skill` (single tag), `it` (`true`), `remote` (`true`),
   `min_budget_rub` (number), `market` (`ru` | `intl`).
3. Requirements: `save_search` and `list_saved_searches` require a personal MCP token
   (`Authorization: Bearer mcp_...`) from `https://openradar.fun/me` («Токен для ИИ-агента»).
   If the call fails with missing auth, explain where to create the token and how to add
   `"headers": { "Authorization": "Bearer mcp_..." }`, and mention connecting Telegram on
   `https://openradar.fun/me#subscriptions`.
4. **Safety-ladder:** `save_search` holds the first call and returns `status: "held"` plus
   `confirmation_token`. Show the held filter summary to the user and only call `save_search`
   again with `confirm: true` and `confirmation_token` after explicit user confirmation.
