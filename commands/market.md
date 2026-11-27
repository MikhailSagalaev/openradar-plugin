---
name: market
description: Estimate the market pay for a skill or a type of work
---

Use the `market-research` skill. Subject: $ARGUMENTS

Decide the `type` (`gig` for a project/order, `job` for employment), extract any
`skills`, `grade`, and preferred `currency`, and call MCP `estimate_compensation`.
Also call `get_research_report` or `get_market_analytics` when the subject maps to a
role slug (`backend`, `frontend`, `devops`, `qa`, `ai`, etc.) for broader context.

Present p25 / median / p75 in USD and RUB, the sample size (`count`), and the basis
(`similar` / `skills` / `type`). Cite `openradar.fun/research` when quoting report
numbers. Never invent numbers when `count < 3` or `basis: none` — say so directly.
