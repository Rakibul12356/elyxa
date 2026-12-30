import { GET, POST, PATCH } from '../../services/httpMethods';

/**
 * Admin Demo Account APIs (Postman: Admin → Demo_Account)
 * GET   /api/v1/admin/demo-accounts → { success, count, password, accounts[] }
 * POST  /api/v1/admin/demo-accounts → { success, message, password, accounts[] }
 * POST  /api/v1/admin/demo-accounts/:id/reset → { success, message, password, account }
 */
export const DEMO_ACCOUNTS_BASE = '/api/v1/admin/demo-accounts';

export async function listDemoAccounts() {
  return GET(DEMO_ACCOUNTS_BASE);
}

/** Create / ensure the 3 UGC demo accounts + sample data */
export async function createDemoAccounts() {
  return POST(DEMO_ACCOUNTS_BASE, {});
}

/**
 * Login as a UGC creator — same as Postman "Login as a creator":
 * POST /api/v1/auth/login { email, password }
 * → { success, message, data: { user, token } }
 */
export async function loginAsDemoCreator({ email, password }) {
  return POST('/api/v1/auth/login', { email, password });
}

/** POST /api/v1/admin/demo-accounts/:id/reset — wipe + reseed sample data */
export async function resetDemoAccount(accountId) {
  return POST(`${DEMO_ACCOUNTS_BASE}/${accountId}/reset`, {});
}

/** PATCH /api/v1/admin/demo-accounts/:id/toggle — enable / disable (one API) */
export async function toggleDemoAccount(accountId) {
  return PATCH(`${DEMO_ACCOUNTS_BASE}/${accountId}/toggle`, {});
}

function emptySampleData() {
  return { goals: 0, tasks: 0, habits: 0, plannerItems: 0, dailyPlans: 0 };
}

function normalizeSampleData(sampleData) {
  if (!sampleData || typeof sampleData !== 'object') return emptySampleData();
  return {
    goals: Number(sampleData.goals) || 0,
    tasks: Number(sampleData.tasks) || 0,
    habits: Number(sampleData.habits) || 0,
    plannerItems: Number(sampleData.plannerItems) || 0,
    dailyPlans: Number(sampleData.dailyPlans) || 0,
  };
}

export function hasSampleDataCounts(sampleData) {
  const s = normalizeSampleData(sampleData);
  return s.goals + s.tasks + s.habits + s.plannerItems + s.dailyPlans > 0;
}

export function formatSampleDataSummary(sampleData) {
  const s = normalizeSampleData(sampleData);
  if (!hasSampleDataCounts(s)) return 'No sample data';
  return `${s.goals} goals · ${s.tasks} tasks · ${s.habits} habits · ${s.plannerItems} planner · ${s.dailyPlans} daily`;
}

function normalizeAccount(item, index = 0, sharedPassword = null) {
  if (!item || typeof item !== 'object') return null;

  const plan = String(item.subscriptionPlan || item.plan || 'ULTIMATE').toUpperCase();
  const sampleData = normalizeSampleData(item.sampleData);
  const name =
    item.fullName ||
    item.name ||
    `${item.firstName || ''} ${item.lastName || ''}`.trim() ||
    `Demo Creator ${index + 1}`;

  return {
    id: item.id || item._id || `demo-${index}`,
    name,
    email: item.email || '—',
    plan: ['FREE', 'STARTER', 'PRO', 'ULTIMATE'].includes(plan) ? plan : 'ULTIMATE',
    role: String(item.role || 'USER').toUpperCase(),
    isDemo: item.isDemo !== false,
    userStatus: String(item.userStatus || '').toUpperCase() || 'ACTIVE',
    subscriptionStatus: String(item.subscriptionStatus || '').toUpperCase() || 'ACTIVE',
    subscriptionEndDate: item.subscriptionEndDate || null,
    deletedAt: item.deletedAt || null,
    disabled: item.disabled === true,
    created: item.created === true,
    reset: item.reset === true,
    sampleData,
    hasSampleData: hasSampleDataCounts(sampleData),
    password: item.password || sharedPassword || null,
  };
}

/**
 * Parse GET/POST list responses: { accounts: [...] }
 */
export function parseDemoAccountsResponse(response) {
  const root = response?.data && Array.isArray(response.data.accounts) ? response.data : response;
  const list = Array.isArray(root?.accounts) ? root.accounts : [];
  const sharedPassword = root?.password || null;
  const accounts = list
    .map((item, index) => normalizeAccount(item, index, sharedPassword))
    .filter(Boolean);

  return {
    accounts,
    password: sharedPassword || accounts.find((a) => a.password)?.password || null,
    count: typeof root?.count === 'number' ? root.count : accounts.length,
    message: root?.message || null,
    success: root?.success !== false,
  };
}

/**
 * Parse single-account responses (reset / toggle):
 * { success, message, password, account: {...} }
 */
export function parseDemoAccountResponse(response) {
  const root = response?.data?.account ? response.data : response;
  const sharedPassword = root?.password || null;
  const account = normalizeAccount(root?.account, 0, sharedPassword);

  return {
    account,
    password: sharedPassword || account?.password || null,
    message: root?.message || null,
    success: root?.success !== false,
  };
}

/** @deprecated use parseDemoAccountsResponse */
export function normalizeDemoAccounts(response) {
  return parseDemoAccountsResponse(response).accounts;
}
