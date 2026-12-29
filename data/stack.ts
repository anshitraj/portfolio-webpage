/**
 * The cubes in the foam pit: languages, frameworks, databases, models and
 * hosting. No blockchains, tokens or apps. `used` names projects whose own `tech` list in
 * projects.ts has it, which the tests check, so nothing here is only a claim.
 *
 * `tone` is the colour of the foam. A one-colour icon is printed on it in
 * white, `ink` for the light ones. `full` pictures cover the whole face.
 */
export type Tech = {
  name: string;
  icon: string;
  tone: string;
  ink?: string;
  full?: true;
  /** Its own colours, on the foam. */
  colour?: true;
  /** What projects.ts calls it, when that is longer. */
  as?: string;
  used: [slug: string, name: string][];
};

const railor: [string, string] = ['railor', 'Railor'];
const railorPay: [string, string] = ['railor-pay', 'Railor Pay'];
const omniclaw: [string, string] = ['omniclaw', 'OmniClaw'];
const algebra: [string, string] = ['algebra', 'Algebra'];
const whowillfund: [string, string] = ['whowillfund', 'whowillfund.me'];
const webcoin: [string, string] = ['webcoin-labs', 'Webcoin Labs'];
const tally: [string, string] = ['tally-this', 'TallyThis'];
const trader: [string, string] = ['solana-trading-bot', 'Solana Trading Bot'];
const signscope: [string, string] = ['ledger-signscope', 'Ledger SignScope'];
const arcpay: [string, string] = ['arcpay', 'ArcPay'];
const arcpass: [string, string] = ['arc-pass', 'Arc Pass'];
const minicast: [string, string] = ['mini-cast-store', 'Mini Cast Store'];
const artyug: [string, string] = ['artyug', 'Artyug'];
const failsafe: [string, string] = ['ledger-agent-firewall', 'Ledger FailSafe'];
const agentic: [string, string] = ['agentic-api-economy', 'Agentic API Economy'];

export const STACK: Tech[] = [
  { name: 'TypeScript', icon: '/tech/typescript.svg', tone: '#3178c6', used: [railor, railorPay, omniclaw] },
  { name: 'React', icon: '/tech/react.svg', tone: '#0e7490', used: [railorPay, omniclaw, webcoin] },
  { name: 'Next.js', icon: '/tech/nextdotjs.svg', tone: '#ecebe4', ink: '#0c0d0c', used: [railor, whowillfund, tally] },
  { name: 'Node.js', icon: '/tech/nodedotjs.svg', tone: '#3c873a', used: [omniclaw, webcoin, arcpay] },
  { name: 'Go', icon: '/tech/go.svg', tone: '#00a3c7', used: [algebra] },
  { name: 'Rust', icon: '/tech/rust.svg', tone: '#b4532a', used: [algebra, trader] },
  { name: 'Python', icon: '/tech/python.svg', tone: '#3a6f9f', as: 'Python SDK', used: [railorPay] },
  { name: 'PostgreSQL', icon: '/tech/postgresql.svg', tone: '#336791', used: [railor, algebra, tally] },
  { name: 'Supabase', icon: '/tech/supabase.svg', tone: '#2a9d6e', used: [webcoin, arcpay, minicast] },
  { name: 'Solidity', icon: '/tech/solidity.svg', tone: '#4a4d57', used: [['private-ledger-flow', 'Private Ledger Flow']] },
  { name: 'Claude', icon: '/tech/claude.svg', tone: '#cf6a4a', used: [tally, algebra, failsafe] },
  { name: 'OpenAI', icon: '/tech/openai.svg', tone: '#0f7a63', used: [algebra] },
  { name: 'Gemini', icon: '/tech/googlegemini.svg', tone: '#635bba', used: [railor, tally, signscope] },
  { name: 'Qwen', icon: '/tech/qwen.svg', tone: '#7a4bd0', as: 'Qwen3', used: [agentic] },
  { name: 'Exa', icon: '/tech/exa.svg', tone: '#1f40ed', used: [whowillfund] },
  { name: 'MCP', icon: '/brands/mcp.svg', tone: '#e4dece', ink: '#1a1916', used: [railor, omniclaw, algebra] },
  { name: 'Google Cloud', icon: '/tech/googlecloud.svg', tone: '#3f7de0', as: 'Cloud Run', used: [railor] },
  { name: 'FastAPI', icon: '/tech/fastapi.svg', tone: '#05877a', used: [omniclaw] },
  { name: 'Drizzle', icon: '/tech/drizzle.svg', tone: '#c5e84f', ink: '#1a1916', used: [railor, railorPay, arcpass] },
  { name: 'Zod', icon: '/tech/zod.svg', tone: '#274d82', used: [railor, railorPay, signscope] },
  { name: 'Vitest', icon: '/tech/vitest.svg', tone: '#5f8a14', used: [railor] },
  { name: 'Docker', icon: '/tech/docker.svg', tone: '#1d74c9', used: [tally] },
  { name: 'Vercel', icon: '/tech/vercel.svg', tone: '#26282a', used: [webcoin] },
  { name: 'Express', icon: '/tech/express.svg', tone: '#d9b26a', ink: '#1a1916', used: [signscope, arcpay] },
  { name: 'Tailwind CSS', icon: '/tech/tailwindcss.svg', tone: '#0f8a92', as: 'TailwindCSS', used: [agentic] },
  { name: 'JavaScript', icon: '/brands/javascript.svg', tone: '#f7df1e', full: true, as: 'JavaScript SDK', used: [railorPay] },
  { name: 'Flutter', icon: '/tech/flutter.svg', tone: '#2b6ea8', used: [artyug] },
  { name: 'Vite', icon: '/tech/vite.svg', tone: '#8a5cf0', used: [['for-you', 'For You']] },
];
