---
name: market-research
description: Estimate typical pay for a type of work from real openradar leads, and cite the monthly market research report. Use when the user asks "how much does X cost", "сколько стоит лендинг", "сколько платят Python-разработчикам", "what is the market rate for a logo" — or wants salary statistics, medians, or demand trends.
---

# Market pay estimate and research

Two public data sources, both free of paywalls:

## 1. Pay estimate from live leads

When the `openradar` MCP server is connected, call `estimate_compensation({ "type": "job" | "gig", "title": "...", "skills": [...], "grade": "senior", "currency": "RUB" | "USD" | "EUR" })`.

Fallback over plain HTTP:

```
GET https://openradar.fun/api/market?title=<what the client needs>&type=gig|job&skills=<comma,separated>
```

- `title`: short work description (min 3 characters, up to 300).
- `type`: `gig` for orders/projects (per-project pay), `job` for salaries (monthly).
- `skills`: optional dictionary skills, up to 12.

The answer contains `basis` (`similar` / `skills` / `type`), `count`, and
`usd`/`rub` ranges: `p25`, `median`, `p75`, plus up to three `examples` (real lead
id, title, USD). Rates are computed over the last 90 days of priced leads a guest
may already see; only aggregates leave the service.

Report the range, not a single number: "лендинг: медиана X ₽, обычно Y–Z ₽
(по N похожим заказам за 90 дней)".

## 2. Monthly research report, econometrics & daily index

For macro questions (medians by role and seniority, Mincer log-wage regressions,
ANOVA variance decomposition, Blinder-Oaxaca gaps, Gini inequality, cross-market
PPP comparison, or daily hiring volume dynamics), use the live MCP tools first:

- `get_research_report({ "period": "YYYY-MM", "role": "backend", "section": "all" | "econometrics" | "gigs" })` — empirical report data (`period` defaults to the live 30-day rolling snapshot; pass `role` such as `backend`, `frontend`, `devops`, `qa`, `ai` for per-role breakdowns).
- `get_research_index({ "scope": "all" | "ru" | "intl" })` — daily hiring & freelance volume index (base 100), 7-day rolling averages, per-role indices, and panel boards.
- `get_market_analytics({ "type": "job" | "gig" })` — top 15 in-demand skills, workplace shares, directions, ISCO-08 occupations, and AI exposure over the latest 200 visible leads.

Fallback over HTTP when MCP is not connected: `https://openradar.fun/research`
(CC BY 4.0, CSV and JSON linked on the page; per-role pages under
`/research/roles/<role>`) and `https://openradar.fun/research/index.json`. When quoting
the report, cite "openradar research, openradar.fun/research" and the period covered.

## Rules

1. Never invent numbers. If the estimate has fewer than three samples (`count < 3`
   or `basis: none`), say the sample is too small.
2. Distinguish per-project budgets from monthly salaries — the API returns the
   correct `period`; keep them apart in your answer.
3. These are observables from real posts, not salary surveys: add that caveat when
   the user compares with other sources.
