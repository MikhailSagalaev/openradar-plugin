#!/usr/bin/env node
/**
 * MCP Harness for openradar agent integrations.
 * Verifies that the openradar MCP server answers spec-compliant JSON-RPC over Streamable HTTP,
 * returns all 11 declared tools, and answers core read/analytics endpoints cleanly.
 *
 * Usage:
 *   node scripts/test-mcp-harness.mjs [url]
 * Default url: https://openradar.fun/mcp
 */

const DEFAULT_URL = process.env.RADAR_MCP_URL || 'https://openradar.fun/mcp';
const endpoint = process.argv[2] || DEFAULT_URL;

const EXPECTED_TOOLS = [
  'search_leads',
  'get_lead_details',
  'estimate_compensation',
  'submit_lead',
  'vote_lead',
  'get_market_analytics',
  'save_search',
  'list_saved_searches',
  'xray_generate_dorks',
  'get_research_report',
  'get_research_index',
];

async function rpc(method, params = {}, id = 1) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${endpoint}`);
  }
  return res.json();
}

async function callTool(name, args, id) {
  const res = await rpc('tools/call', { name, arguments: args }, id);
  const raw = res.result?.content?.[0]?.text;
  if (!raw) throw new Error(`${name} returned no content: ${JSON.stringify(res)}`);
  return JSON.parse(raw);
}

async function run() {
  console.log(`Running openradar MCP harness against: ${endpoint}`);

  // 1. Initialize
  const init = await rpc('initialize', { protocolVersion: '2025-06-18' }, 1);
  if (!init.result || !init.result.serverInfo || init.result.serverInfo.name !== 'openradar') {
    throw new Error(`initialize failed: ${JSON.stringify(init)}`);
  }
  console.log(`[PASS] initialize: protocol ${init.result.protocolVersion}, server ${init.result.serverInfo.name}`);

  // 2. tools/list
  const toolsRes = await rpc('tools/list', {}, 2);
  const tools = toolsRes.result?.tools || [];
  const toolNames = tools.map((t) => t.name);
  console.log(`[PASS] tools/list: found ${tools.length} tools (${toolNames.join(', ')})`);
  for (const required of EXPECTED_TOOLS) {
    if (!toolNames.includes(required)) {
      throw new Error(`Missing expected tool: ${required}`);
    }
  }

  // 3. search_leads with workplace and direction
  const search = await callTool('search_leads', { workplace: 'remote', direction: 'backend', limit: 3 }, 3);
  if (!Array.isArray(search.results)) throw new Error('search_leads results is not an array');
  console.log(`[PASS] search_leads: received ${search.results.length} remote backend leads`);

  // 4. get_market_analytics
  const analytics = await callTool('get_market_analytics', { type: 'job' }, 4);
  if (typeof analytics.total_analyzed_leads !== 'number') {
    throw new Error('Invalid analytics response');
  }
  console.log(`[PASS] get_market_analytics: analyzed ${analytics.total_analyzed_leads} leads, top skills: ${analytics.top_skills?.length || 0}`);

  // 5. estimate_compensation
  const estimate = await callTool('estimate_compensation', { type: 'job', title: 'Backend Developer', skills: ['Go'] }, 5);
  if (!estimate.basis || !estimate.type) throw new Error('Invalid estimate_compensation response');
  console.log(`[PASS] estimate_compensation: basis=${estimate.basis}, count=${estimate.count}`);

  // 6. xray_generate_dorks
  const xray = await callTool('xray_generate_dorks', { company: 'Avito', role: 'Go Developer', skills: ['Go'] }, 6);
  if (!Array.isArray(xray.dorks) || xray.dorks.length === 0) throw new Error('Invalid xray_generate_dorks response');
  console.log(`[PASS] xray_generate_dorks: generated ${xray.dorks.length} search dorks`);

  // 7. get_research_index
  const index = await callTool('get_research_index', { scope: 'all' }, 7);
  if (typeof index.version !== 'number') throw new Error('Invalid get_research_index response');
  console.log(`[PASS] get_research_index: version=${index.version}`);

  // 8. get_research_report
  const report = await callTool('get_research_report', { role: 'backend', section: 'econometrics' }, 8);
  if (!report.slug && typeof report.n !== 'number') throw new Error('Invalid get_research_report response');
  console.log(`[PASS] get_research_report: slug=${report.slug}, n=${report.n}`);

  console.log('\nAll MCP harness checks passed successfully.');
}

run().catch((err) => {
  console.error(`\nHarness FAILED: ${err.message}`);
  process.exit(1);
});
