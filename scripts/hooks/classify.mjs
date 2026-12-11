// What a tool call does, read from its name and its input. Connector tool
// names are not known in advance, so every MCP tool is judged by the action
// words in its name, the way Frontal's gtm-guard does it (Frontal-so/
// go-to-market-orchestrator, plugins/gtm-guard). It errs toward asking: a
// wrong question costs a click, a missed send costs a campaign. A connector
// call passes without a question only when its name is plainly a read; any
// name it cannot place is UNKNOWN, and the guard asks.

export const SEND = 'send';
export const DELETE = 'delete';
export const SPEND = 'spend';
export const WRITE = 'write';
export const CREATE_CAMPAIGN = 'create-campaign';
export const PAUSE_CAMPAIGN = 'pause-campaign';
export const UNKNOWN = 'unknown';

const W = (s) => new Set(s.split(' '));
const DELETE_WORDS = W('delete remove archive purge destroy trash wipe erase');
const STRONG_SEND = W('send forward launch activate publish enroll enrol dispatch deliver');
const VERB_SEND = W('post queue reply respond rsvp');
const ANSWER = W('accept decline tentatively');
const INVITE = W('event events invite invites invitation invitations meeting meetings');
const VERB_WRITE = W('label unlabel apply untrash unmark');
const SOFT_SEND = W('start resume unpause schedule push enable turn_on restart unstop');
const CAMPAIGN = W('campaign campaigns sequence sequences cadence cadences email emails message messages outreach');
const SEQUENCE = W('campaign campaigns sequence sequences cadence cadences');
const LEAD = W('lead leads prospect prospects contact contacts recipient recipients');
const ADD = W('add import upload move push');
const ATTACH = W('add import upload move push assign attach subscribe insert put enroll enrol');
const SPEND_WORDS = W('enrich enrichment reveal unlock waterfall');
const LOOKUP = W('finder lookup locate');
const PERSON = W('email emails phone phones mobile person people');
const VERIFY = W('verify verification validate validation');
const CONTACT_DATA = W('email emails phone phones mobile contact contacts person people');
const NOT_CONTACT = W('template templates campaign campaigns thread threads inbox domain domains folder folders');
const WRITE_WORDS = W('create add update upsert edit set assign move merge import upload patch put tag append insert bulk batch write save modify change convert associate link attach mark pause stop duplicate clone schedule push unsubscribe enable disable turn_on queue new budget bid');
const STRONG_WRITE = W('create update upsert merge import upload modify patch write');
const READ_VERBS = W('get list search find read fetch query count describe retrieve view show check lookup preview export analyze');
const READ_NOUNS = W('status statuses stats statistics count counts history log logs report reports details detail info records metrics activity analytics summary');
const CONJ = W('and or then');
const CREATE_VERBS = W('create new add duplicate clone copy make build');
const PAUSE_VERBS = W('pause stop suspend halt deactivate disable');
// Words that mean "do whatever the input says": never a plain read.
const GENERIC = W('run execute exec invoke call do perform action actions api request requests raw graphql sql command commands trigger webhook');
const CAMPAIGN_KIND = W('campaign campaigns sequence sequences cadence cadences enroll enrol enrollment enrolment');

export function tokens(name) {
  const spaced = String(name).replace(/([a-z0-9])([A-Z])/g, '$1_$2');
  return spaced.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function has(set, words) {
  for (const w of words) if (set.has(w)) return true;
  return false;
}

function verbPositions(ordered) {
  const out = new Set(ordered.slice(0, 1));
  for (let i = 1; i < ordered.length; i++) if (CONJ.has(ordered[i - 1])) out.add(ordered[i]);
  return out;
}

export function classifyTool(tool) {
  const ordered = tokens(tool);
  const words = new Set(ordered);
  for (let i = 0; i + 1 < ordered.length; i++) if (ordered[i] === 'turn' && ordered[i + 1] === 'on') words.add('turn_on');
  const readLeads = ordered.length > 0 && READ_VERBS.has(ordered[0]);
  const verbs = verbPositions(ordered);
  const toIdx = ordered.lastIndexOf('to');
  const afterTo = new Set(toIdx >= 0 ? ordered.slice(toIdx + 1) : []);
  const contactData = has(words, CONTACT_DATA) && !has(words, NOT_CONTACT);
  const findsContact = words.has('find') && contactData && has(words, W('email emails phone phones mobile'));
  const looksUp = has(words, LOOKUP) && has(words, PERSON) && !has(words, NOT_CONTACT);
  const verifies = has(words, VERIFY) && contactData;

  const generic = has(words, GENERIC);
  if (readLeads && READ_NOUNS.has(ordered[ordered.length - 1]) && !has(words, CONJ) && !generic && !(findsContact || looksUp || verifies)) return null;
  if (has(words, DELETE_WORDS)) return DELETE;
  if (has(words, STRONG_SEND)) return SEND;
  if (has(verbs, VERB_SEND) || (words.has('reply') && !readLeads)) return SEND;
  if (has(verbs, ANSWER) && has(words, INVITE)) return SEND;
  if (has(words, ADD) && has(words, LEAD) && has(words, CAMPAIGN)) return SEND;
  if (has(words, ATTACH) && has(afterTo, SEQUENCE)) return SEND;
  if (has(words, SPEND_WORDS) || findsContact || looksUp || verifies) return SPEND;
  if (!readLeads && has(verbs, CREATE_VERBS) && has(words, SEQUENCE) && !has(words, LEAD)) return CREATE_CAMPAIGN;
  if (!readLeads && has(words, PAUSE_VERBS) && has(words, SEQUENCE)) return PAUSE_CAMPAIGN;
  if (has(words, STRONG_WRITE)) return WRITE;
  if (readLeads) return has(verbs, VERB_WRITE) ? WRITE : (generic ? UNKNOWN : null);
  if (has(words, SOFT_SEND) && has(words, CAMPAIGN)) return SEND;
  if (has(words, WRITE_WORDS) || has(verbs, VERB_WRITE)) return WRITE;
  // Nothing above matched: a plain read only when a read verb is in the name
  // and no word says "run whatever the input says".
  return has(words, READ_VERBS) && !generic ? null : UNKNOWN;
}

// A send either loads or starts a campaign (the 90% gate and the 5% stop
// apply) or is one message to the people named in it (it asks, and opt-outs
// are refused).
export function sendKind(tool) {
  const words = new Set(tokens(tool));
  if (has(words, CAMPAIGN_KIND)) return 'campaign';
  if (has(words, ATTACH) && has(words, LEAD)) return 'campaign';
  return 'message';
}

export function splitMcp(toolName) {
  const parts = String(toolName).split('__');
  if (parts.length < 3 || parts[0] !== 'mcp') return { server: null, tool: null };
  return { server: parts[1], tool: parts.slice(2).join('__') };
}

// Every string value in a tool input, one level of nesting at a time.
export function stringValues(input, out = [], depth = 0) {
  if (depth > 6 || input === null || input === undefined) return out;
  if (typeof input === 'string' || typeof input === 'number') { out.push(String(input)); return out; }
  if (Array.isArray(input)) { for (const v of input) stringValues(v, out, depth + 1); return out; }
  if (typeof input === 'object') for (const v of Object.values(input)) stringValues(v, out, depth + 1);
  return out;
}

const LIVE_VALUE = /^(active|activated|live|running|launch|launched|start|started|on|enabled|scheduled|sending|published|resume|resumed)$/i;
const SAFE_VALUE = /^(paused|pause|draft|drafts|inactive|stopped|off|disabled)$/i;
const STATE_KEY = /(^|_)(status|state|mode)$/i;
const LIVE_FLAG = /(activate|launch|start|enable|send_now|auto_start|autostart|go_live|publish|schedule_now|is_active|active)$/i;

// For a campaign creation: 'live' when the input asks for a live state,
// 'paused' when it states paused or draft, 'unstated' otherwise.
export function campaignState(input, depth = 0) {
  let found = 'unstated';
  if (!input || typeof input !== 'object' || depth > 6) return found;
  for (const [k, v] of Object.entries(input)) {
    const key = k.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
    if (typeof v === 'string' && STATE_KEY.test(key)) {
      if (LIVE_VALUE.test(v.trim())) return 'live';
      if (SAFE_VALUE.test(v.trim())) found = 'paused';
    } else if (v === true && LIVE_FLAG.test(key)) {
      return 'live';
    } else if (v === false && /(paused|draft)$/.test(key)) {
      return 'live';
    } else if (v === true && /(paused|draft|is_draft)$/.test(key)) {
      found = 'paused';
    } else if (v && typeof v === 'object') {
      const inner = campaignState(v, depth + 1);
      if (inner === 'live') return 'live';
      if (inner === 'paused') found = 'paused';
    }
  }
  return found;
}

// Shell commands.
const METHOD = [
  /(?:^|\s)(?:-[A-Za-z]*X\s*|--request[=\s]+)['"]?(POST|PUT|PATCH|DELETE)\b/i,
  /\b(?:requests|httpx|session|client|axios|got|ky|superagent)\.(post|put|patch|delete)\s*\(/i,
  /method['"]?\s*[:=]\s*['"](POST|PUT|PATCH|DELETE)['"]/i,
  /\bMethod\s*=\s*(POST|PUT|PATCH|DELETE)\b/i,
  /-Method\s+['"]?(POST|PUT|PATCH|DELETE)\b/i,
  /--method[=\s]+['"]?(POST|PUT|PATCH|DELETE)\b/i,
  /\.request\s*\(\s*(?:method\s*=\s*)?['"](POST|PUT|PATCH|DELETE)['"]/i,
];
const HIDDEN_METHOD = [
  /(?:^|\s)(?:-[A-Za-z]*X\s*|--request[=\s]+)['"]?\$/,
  /\bcurl\b[\s\S]*(?:^|\s)(?:-K|--config)(?=[\s=])/,
  /--method[=\s]+['"]?\$/,
  /-Method\s+['"]?\$/i,
  /\bmethod['"]?\s*:\s*(?!['"`]|(?:GET|HEAD|OPTIONS)\b)[A-Za-z_$]/,
];
const BODY = /(?:^|\s)(?:-d|-F|--data[\w-]*|--form[\w-]*|--json|--post-data|--post-file|-T|--upload-file)(?=[\s=]|$)/;
const CURL_CLUSTER = /\bcurl\b[^|;&\n]*?\s-[A-Za-z]*[dFT]\b/;
const NET_CLIENT = /\b(curl|wget|Invoke-RestMethod|Invoke-WebRequest|irm|iwr|fetch|requests|httpx|axios|http|https|xh|nc|ncat)\b/i;

export function shellNetworkWrite(command) {
  const c = String(command || '');
  if (!NET_CLIENT.test(c)) return false;
  if (METHOD.some((re) => re.test(c))) return true;
  if (HIDDEN_METHOD.some((re) => re.test(c))) return true;
  if (/\bcurl\b|\bwget\b/.test(c) && (BODY.test(c) || CURL_CLUSTER.test(c))) return true;
  return false;
}
