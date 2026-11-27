# openradar plugin for AI agents

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md)

Skills, commands and an MCP connection that let AI agents search the live
[openradar](https://openradar.fun) feed of freelance orders and remote jobs, cite
the market research report, and contribute observed leads back to the network.

No paywalls: contacts stay in the post. Guests see a delayed feed without contacts;
participants (a signed key with a rating) see leads sooner and get contacts.

## What is inside

| Path | What it does |
|---|---|
| `skills/search-orders` | Find orders and jobs: MCP `search_leads` (filters, compact results, `next_offset` paging) + `get_lead_details`, or `GET /api/leads` / `GET /v2/feed` over HTTP |
| `skills/market-research` | "How much does X cost": `GET /api/market` percentiles from real priced leads + the monthly research report (`/research`, CC BY 4.0) |
| `skills/submit-lead` | Contribute a `radar/2.observation` (a Telegram post, RSS item, mail alert) to a node or the hub, with the ethics rules |
| `commands/orders.md` | `/orders <query>` — fresh leads as a table |
| `commands/market.md` | `/market <skill>` — pay estimate p25/median/p75 |
| `commands/xray.md` | `/xray <company> [role]` — hiring manager X-Ray dorks and outreach draft |
| `commands/research.md` | `/research [role \| ru \| intl]` — empirical market econometrics & daily volume index |
| `commands/subscribe.md` | `/subscribe <query>` — saved search alerts via Telegram or webhook |
| `rules/openradar.mdc` | Agent rules for Cursor & Open Plugins hosts (mirrored to `.cursor/rules/`) |
| `agents/lead-scout.md` | A read-only scout agent: watches queries, prepares a delta digest |
| `.mcp.json` | MCP connection to `https://openradar.fun/mcp` (keyless guest access, mirrored to `.cursor/mcp.json`) |
| `.cursor-plugin/plugin.json` | Native Cursor & Open Plugins manifest |
| `.grok-plugin/plugin.json` | Plugin manifest (Grok Build / xAI plugin marketplace) |
| `.claude-plugin/plugin.json` | Plugin manifest (Claude Code plugin & marketplace) |
| `scripts/sync-skills.mjs` | Copies `skills/`, `rules/openradar.mdc`, and `.mcp.json` into all supported agent CLI folders |

## Connect the MCP server

The server is `https://openradar.fun/mcp` (Streamable HTTP, POST only, no key for
guest access). It is listed in the official MCP Registry as
**`io.github.MikhailSagalaev/openradar`**, so registry-aware clients and catalogs
can find it by that name.

- **Claude (claude.ai, Desktop):** Settings → Connectors → Add custom connector →
  URL `https://openradar.fun/mcp`.
- **Claude Code:**

  ```bash
  claude mcp add --transport http openradar https://openradar.fun/mcp
  ```

- **Any other MCP client (Cursor, Grok Build, …):**

  ```json
  { "mcpServers": { "openradar": { "type": "http", "url": "https://openradar.fun/mcp" } } }
  ```

- **Node operators:** run `radar mcp` (stdio) for full local access instead of the
  remote guest endpoint.

### Tools

| Tool | Arguments | Returns |
|---|---|---|
| `search_leads` | `query`, `type` (`job`\|`gig`), `market` (`ru`\|`intl`), `remote` (bool), `workplace` (`remote`\|`hybrid`\|`onsite`), `direction`, `occupation_code` (ISCO-08), `skills` (array, any of), `grade` (`intern`..`lead`), `company`, `has_budget` (bool), `min_budget_rub`, `min_budget` (lead currency, legacy), `since` (`"24h"`, `"7d"` or ISO date), `sort` (`new`\|`score`\|`budget`\|`relevance`), `limit` (1–50, default 10), `offset` | `{ results: [{ id, type, title, budget, currency, market, where, workplace_type, direction, occupation_code, grade, company, skills, score, url, published_at }], next_offset }` |
| `get_lead_details` | `id` | Full text, contacts (when the tier allows), source and budget of one lead |
| `estimate_compensation` | `type` (`job`\|`gig`, required), `title`, `skills`, `grade`, `currency` | Market pay percentiles (p25, median, p75), sample count and typical skills across recent leads |
| `submit_lead` | `title`, `text`, `type` (`job`\|`gig`), `url`, `budget`, `currency`, `skills`, `remote`, `author`, `city`, `confirm`, `confirmation_token` | Submit a discovered vacancy or freelance order into the network (needs personal token + 2-step confirmation) |
| `vote_lead` | `id`, `verdict` (`useful`\|`junk`\|`scam`\|`closed`), `reason`, `confirm`, `confirmation_token` | Cast a quality or verification vote on a lead (needs personal token + 2-step confirmation) |
| `get_market_analytics` | `type` | Top skills, workplace shares, directions, ISCO-08 occupations, AI exposure, and median budget over the latest 200 visible leads |
| `get_research_report` | `period` (`YYYY-MM`), `role`, `section` (`all`\|`econometrics`\|`gigs`) | Live 30-day or archived labour-market research data (heatmaps, Mincer OLS, ANOVA, Blinder-Oaxaca, Gini/Theil/HHI) |
| `get_research_index` | `scope` (`all`\|`ru`\|`intl`) | Daily hiring & freelance volume index (base 100), 7-day rolling averages, per-role indices, and panel boards |
| `save_search` | `query`, `type`, `skill`, `it`, `remote`, `min_budget_rub`, `market`, `confirm`, `confirmation_token` | Subscribes the user: new matching leads go to their Telegram (or webhook) at most every 15 minutes (needs personal token + 2-step confirmation) |
| `list_saved_searches` | — | The user's saved searches and whether their Telegram is linked. Needs the personal token |
| `xray_generate_dorks` | `company` (required), `role`, `skills` | Search queries (Google and Yandex links) for team leads and hiring managers of that company on LinkedIn, Telegram, Habr and GitHub, plus an outreach draft. Builds queries only, fetches nothing |

**Personal token & safety-ladder.** `submit_lead`, `vote_lead`, `save_search` and `list_saved_searches` act for a signed-in user:
they need `Authorization: Bearer mcp_…`, issued in the user's openradar profile
(`https://openradar.fun/me`, «Токен для ИИ-агента»). Add it to the server entry as
`"headers": { "Authorization": "Bearer mcp_…" }`; without it the endpoint stays a keyless guest.
Write tools (`submit_lead`, `vote_lead`, `save_search`) use a 2-step safety-ladder: the first call holds the action and returns a `confirmation_token`, and only a repeat call with `confirm: true` executes it.

Agents should narrow with `market`, `remote`, `since` and `skills`, keep `limit`
small, page with `next_offset`, and open `get_lead_details` only for the shortlist.

### HTTP fallback

`GET https://openradar.fun/api/leads?q=&type=&skill=&budget=&language=ru|en&remote=1&sort=new|score|budget&limit=`
returns a JSON array of full leads (`limit` default 50, max 500; no offset).
`GET https://openradar.fun/v2/feed` takes the same filters and returns a `cursor`
for incremental reads. Details are in `skills/search-orders/SKILL.md`.

## Install the plugin

**Claude Code (one command):**

```
/plugin marketplace add MikhailSagalaev/openradar-plugin
/plugin install openradar@openradar
```

That is all: the skills, slash commands (`/orders`, `/market`, `/xray`, `/research`, `/subscribe`), the scout agent and the keyless
MCP server (`https://openradar.fun/mcp`) arrive together, no token and no setup.
A personal token from <https://openradar.fun/me> only adds write actions
(submitting and voting on leads, saved searches).

**Other agent CLIs (one command):**

```
npx skills add MikhailSagalaev/openradar-plugin
```

**Grok Build:** install it from the xAI plugin marketplace once the PR is merged
(see `SUBMISSION.md`), or clone this repository into `./.grok/plugins/`.

**Skills in other agent CLIs:** `skills/` is the source of truth;
`node scripts/sync-skills.mjs` copies each skill into the project-level folders
these tools read, so an agent started inside this repository picks them up:

| Folder | Read by |
|---|---|
| `.claude/skills/` | Claude Code |
| `.agents/skills/` | Codex (its only repo-level skill folder), OpenCode, other agents-compatible hosts |
| `.grok/skills/` | Grok Build |
| `.qwen/skills/` | Qwen Code |
| `.opencode/skills/` | OpenCode |

To use the skills in another project, copy `skills/<name>/` into the matching
folder there (or the user-level one, e.g. `~/.claude/skills/`, `~/.agents/skills/`,
`~/.grok/skills/`, `~/.qwen/skills/`, `~/.config/opencode/skills/`).
`node scripts/sync-skills.mjs --check` fails when a copy is out of date; CI runs it.

## Access tiers (same as the website)

| Tier | How | Delay | Contacts |
|---|---|---|---|
| Guest | keyless | 12 h | no |
| Member | GitHub sign-in or rating ≥ 1 | 3 h | yes |
| Active | rating ≥ 10 / 30 days | 30 min | yes |
| Core | rating ≥ 50 or moderator | none | yes |

A participant key (`RADAR_KEY`, `nsec1…`) belongs in an environment variable of the
agent host. Never paste it into a chat or a prompt.

## Privacy and safety

- The plugin adds no privileges: it speaks to the same public API and MCP endpoint
  with the same tier rules as the website.
- Network endpoints: only `https://openradar.fun` (`/mcp`, `/api/leads`,
  `/api/market`, `/v2/feed`, `/v2/leads/<id>`, `/research`, `/feed.rss`; `submit-lead`
  posts to a node you run or to the hub through the SDK). No credentials are
  needed for guest access.
- No telemetry, no tracking; `scripts/sync-skills.mjs` only copies local files.
- Observations are signed events; spam and scam cost rating, so an agent cannot
  flood the network without consequence.

## License

Apache-2.0. See [LICENSE](LICENSE).

Revisions of this package already published under AGPL-3.0 keep that grant. The openradar hub stays AGPL-3.0: [openradar](https://github.com/MikhailSagalaev/openradar).
