---
name: xray
description: Generate X-Ray hiring manager search queries and outreach drafts for a company
---

Find engineering leaders, team leads, and hiring managers directly via `openradar`. Target: $ARGUMENTS

Parse the target into:
- `company` (required — actual employer name, never a Telegram channel or aggregator)
- optional `role` (e.g. `"Senior Go Developer"`, `"Staff Frontend"`)
- optional `skills` array (e.g. `["Go", "Kafka"]`)

Call MCP `xray_generate_dorks({ "company": "...", "role": "...", "skills": [...] })`.
Present the generated Boolean queries and direct search links grouped by platform
(LinkedIn, Telegram, Habr, GitHub), along with the personalized outreach draft.

Guardrails:
- This tool generates queries only and never sends messages or scrapes targets.
- If the user passed a channel name instead of an employer, ask for the real company name (or inspect the lead via `get_lead_details` first).
