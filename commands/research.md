---
name: research
description: Fetch openradar empirical labour-market econometrics and the daily hiring index
---

Use the `market-research` skill. Focus: $ARGUMENTS

Inspect live empirical openradar research using MCP tools:
1. If the user asks about a specific role (e.g. `backend`, `frontend`, `devops`, `qa`, `ai`), econometrics (`mincer`, `anova`, `oaxaca`, `gini`, `ppp`), freelance share (`gigs`), or an archive month (`YYYY-MM`), call `get_research_report({ "period": ..., "role": ..., "section": ... })`.
2. If the user asks about market momentum, hiring activity trends, `ru` vs `intl` panels, or daily volume, call `get_research_index({ "scope": "all" | "ru" | "intl" })`.
3. Optionally pair with `get_market_analytics({ "type": "job" | "gig" })` for top 15 live skills and ISCO-08 distributions.

Summarize exact metrics, sample counts (`n`, `withPay`), medians, IQR, and panel scope, citing `openradar.fun/research` (CC BY 4.0). Do not fabricate or extrapolate missing figures.
