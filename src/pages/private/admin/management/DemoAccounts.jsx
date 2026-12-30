import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Copy, Loader2, LogIn, Plus, RotateCcw, ShieldOff } from 'lucide-react';
import { toast } from 'react-toastify';
import { setCredentials } from '../../../../features/auth/authSlice';
import {
  createDemoAccounts,
  formatSampleDataSummary,
  listDemoAccounts,
  loginAsDemoCreator,
  parseDemoAccountResponse,
  parseDemoAccountsResponse,
  resetDemoAccount,
  toggleDemoAccount,
} from '../../../../features/users/demoAccountsApi';
import { backupAdminSession } from '../../../../features/users/demoSession';
import ConfirmActionModal from './demoAccountsComponents/ConfirmActionModal';

const PLAN_STYLES = {
  FREE: 'bg-[#F1F5F9] text-[#334155]',
  STARTER: 'bg-[#E0F2FE] text-[#0369B6]',
  PRO: 'bg-[#E0E7FF] text-[#4338CA]',
  ULTIMATE: 'bg-[#F3E8FF] text-[#7E22D7]',
};

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'DC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getErrorMessage(err, fallback) {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  } catch {
    toast.error('Could not copy to clipboard.');
  }
}

export default function DemoAccounts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [sharedPassword, setSharedPassword] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [confirm, setConfirm] = useState(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await listDemoAccounts();
      const parsed = parseDemoAccountsResponse(response);
      setAccounts(parsed.accounts);
      setSharedPassword(parsed.password);
    } catch (err) {
      setAccounts([]);
      setSharedPassword(null);
      setLoadError(getErrorMessage(err, 'Could not load demo accounts.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const stats = useMemo(() => {
    const total = accounts.length;
    const enabled = accounts.filter((a) => !a.disabled).length;
    const withData = accounts.filter((a) => a.hasSampleData).length;
    return { total, enabled, withData };
  }, [accounts]);

  const closeConfirm = () => {
    if (actionLoading) return;
    setConfirm(null);
  };

  const runAction = async (key, fn, successMessage) => {
    setActionLoading(key);
    try {
      const result = await fn();
      if (successMessage) toast.success(successMessage);
      setConfirm(null);
      return result;
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed.'));
      return null;
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreate = () => {
    setConfirm({
      type: 'create',
      title: 'Create demo accounts',
      description:
        'This will create up to 3 UGC demo accounts with Ultimate access and realistic sample tasks, habits, goals, and daily plans.',
      confirmLabel: 'Create accounts',
      confirmTone: 'primary',
    });
  };

  const handleToggle = (account) => {
    setConfirm({
      type: 'toggle',
      account,
      title: account.disabled ? 'Enable demo account' : 'Disable demo account',
      description: account.disabled
        ? `Enable ${account.email} so creators can sign in again for demos.`
        : `Disable ${account.email}. Creators will not be able to sign in until re-enabled.`,
      confirmLabel: account.disabled ? 'Enable' : 'Disable',
      confirmTone: account.disabled ? 'primary' : 'warning',
    });
  };

  const handleReset = (account) => {
    setConfirm({
      type: 'reset',
      account,
      title: 'Reset sample data',
      description: `Wipe and reseed fake demo data for ${account.email}. This does not touch real customer accounts.`,
      confirmLabel: 'Reset & reseed',
      confirmTone: 'warning',
    });
  };

  const handleLoginAs = (account) => {
    setConfirm({
      type: 'login-as',
      account,
      title: 'Login as creator',
      description: `Sign in as ${account.email} via /auth/login and open the user dashboard. Your admin session is saved so you can return from the creator app.`,
      confirmLabel: 'Login as creator',
      confirmTone: 'primary',
    });
  };

  const handleCopyCredentials = (account) => {
    const password = account.password || sharedPassword;
    if (!password) {
      toast.error('Password not available for this account.');
      return;
    }
    copyText(`${account.email}\n${password}`, 'Email & password copied.');
  };

  const onConfirm = async () => {
    if (!confirm) return;

    if (confirm.type === 'create') {
      const result = await runAction('create', () => createDemoAccounts());
      if (!result) return;

      const parsed = parseDemoAccountsResponse(result);
      if (parsed.password) setSharedPassword(parsed.password);
      if (parsed.accounts.length) setAccounts(parsed.accounts);

      toast.success(parsed.message || 'Demo accounts are ready');
      // Refresh list so sampleData counts come from GET
      await loadAccounts();
      return;
    }

    const account = confirm.account;
    if (!account) return;

    if (confirm.type === 'toggle') {
      const result = await runAction(`toggle-${account.id}`, () => toggleDemoAccount(account.id));
      if (!result) return;

      const parsed = parseDemoAccountResponse(result);
      if (parsed.password) setSharedPassword(parsed.password);
      if (parsed.account) {
        setAccounts((prev) =>
          prev.map((item) => (item.id === parsed.account.id ? parsed.account : item))
        );
      } else {
        setAccounts((prev) =>
          prev.map((item) =>
            item.id === account.id ? { ...item, disabled: !item.disabled } : item
          )
        );
      }
      const nowDisabled = parsed.account ? parsed.account.disabled : !account.disabled;
      toast.success(
        parsed.message || (nowDisabled ? 'Demo account disabled.' : 'Demo account enabled.')
      );
      return;
    }

    if (confirm.type === 'reset') {
      const result = await runAction(`reset-${account.id}`, () => resetDemoAccount(account.id));
      if (!result) return;

      const parsed = parseDemoAccountResponse(result);
      if (parsed.password) setSharedPassword(parsed.password);
      if (parsed.account) {
        setAccounts((prev) =>
          prev.map((item) => (item.id === parsed.account.id ? parsed.account : item))
        );
      } else {
        await loadAccounts();
      }
      toast.success(parsed.message || 'Demo account sample data reset');
      return;
    }

    if (confirm.type === 'login-as') {
      const email = account.email;
      const password = account.password || sharedPassword;
      if (!email || !password) {
        toast.error('Demo email/password missing. Refresh the list and try again.');
        setConfirm(null);
        return;
      }

      setActionLoading(`login-${account.id}`);
      try {
        backupAdminSession();
        const result = await loginAsDemoCreator({ email, password });
        if (!result?.success || !result?.data?.token || !result?.data?.user) {
          throw new Error(result?.message || 'Login failed');
        }

        dispatch(
          setCredentials({
            token: result.data.token,
            user: result.data.user,
          })
        );
        setConfirm(null);
        toast.success(result.message || `Logged in as ${result.data.user.fullName || email}`);
        navigate('/dashboard');
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not login as creator.'));
      } finally {
        setActionLoading(null);
      }
    }
  };

  return (
    <div className="w-full py-7.5 max-lg:min-h-0 max-lg:py-4 max-lg:sm:py-6">
      <div className="mb-5 flex w-full items-start justify-between gap-4 max-lg:mb-4 max-lg:flex-col">
        <div className="flex flex-col items-start gap-2">
          <p className="text-[20px] font-medium text-[#181818] dark:text-white">Demo Accounts</p>
          <p className="max-w-2xl text-[12px] font-medium text-[#c2c2c2] dark:text-gray-400 max-lg:text-sm">
            Manage UGC creator accounts for TikTok, Reels, Shorts, and influencer demos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCreate}
            disabled={!!actionLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#8022fe] px-3.5 py-2 text-[12px] font-medium text-white hover:bg-[#6b1ad9] disabled:opacity-50"
          >
            <Plus size={14} />
            Create demo accounts
          </button>
        </div>
      </div>

      {loadError && (
        <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-3.5 py-3 text-[12px] text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
          {loadError}
        </div>
      )}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Demo accounts', value: stats.total },
          { label: 'Enabled', value: stats.enabled },
          { label: 'With sample data', value: stats.withData },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-[#f2f2f2] bg-white px-4 py-3 shadow-[0px_2px_4px_0px_rgba(0,0,0,0.03)] dark:border-zinc-700 dark:bg-zinc-800"
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-[#c2c2c2]">
              {stat.label}
            </p>
            <p className="mt-1 text-[22px] font-medium text-[#181818] dark:text-white">
              {loading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-[#f2f2f2] bg-white shadow-[0px_2px_4px_0px_rgba(0,0,0,0.03)] dark:border-zinc-700 dark:bg-zinc-800">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#8022fe]" />
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-200">Loading demo accounts…</p>
            </div>
          </div>
        ) : accounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <ShieldOff className="text-[#c2c2c2]" size={28} />
            <p className="text-sm font-medium text-[#181818] dark:text-white">No demo accounts yet</p>
            <p className="max-w-md text-[12px] text-[#5d5d5d] dark:text-gray-400">
              Create the starter set of UGC accounts with premium feature access and sample planner
              data for immediate filming.
            </p>
            <button
              type="button"
              onClick={handleCreate}
              className="mt-1 inline-flex items-center gap-2 rounded-lg bg-[#8022fe] px-3.5 py-2 text-[12px] font-medium text-white hover:bg-[#6b1ad9]"
            >
              <Plus size={14} />
              Create 3 demo accounts
            </button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-[#f2f2f2] bg-[#fcfcfc] dark:border-zinc-700 dark:bg-zinc-800">
                    {['Creator', 'Plan', 'Status', 'Sample data', 'Sub ends', 'Actions'].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-6 py-2.5 text-left text-[12px] font-medium tracking-wider text-[#c2c2c2] uppercase dark:text-zinc-500"
                        >
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((account) => (
                    <tr
                      key={account.id}
                      className="border-b border-[#f2f2f2] last:border-0 dark:border-zinc-700"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3e8ff] text-[11px] font-semibold text-[#7e22d7]">
                            {getInitials(account.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-[#181818] dark:text-white">
                              {account.name}
                            </p>
                            <p className="truncate text-[12px] text-[#5d5d5d] dark:text-gray-400">
                              {account.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex rounded-md px-2.5 py-1 text-[11px] font-semibold ${PLAN_STYLES[account.plan] || PLAN_STYLES.ULTIMATE}`}
                        >
                          {account.plan}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            account.disabled
                              ? 'bg-[#F3F4F6] text-[#6B7280]'
                              : 'bg-[#DCFCE7] text-[#16A34A]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${account.disabled ? 'bg-gray-400' : 'bg-green-600'}`}
                          />
                          {account.disabled ? 'Disabled' : 'Enabled'}
                        </span>
                      </td>
                      <td className="max-w-[220px] px-6 py-3.5 text-[12px] text-[#5d5d5d] dark:text-gray-300">
                        {formatSampleDataSummary(account.sampleData)}
                      </td>
                      <td className="px-6 py-3.5 text-[12px] text-[#5d5d5d] dark:text-gray-300">
                        {formatDate(account.subscriptionEndDate)}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ActionChip
                            icon={Copy}
                            label="Copy"
                            onClick={() => handleCopyCredentials(account)}
                            disabled={!!actionLoading}
                          />
                          <ActionChip
                            icon={LogIn}
                            label="Login as"
                            onClick={() => handleLoginAs(account)}
                            disabled={account.disabled || !!actionLoading}
                          />
                          <ActionChip
                            icon={RotateCcw}
                            label="Reset"
                            onClick={() => handleReset(account)}
                            disabled={!!actionLoading}
                          />
                          <StatusToggle
                            enabled={!account.disabled}
                            onClick={() => handleToggle(account)}
                            disabled={!!actionLoading}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 p-4 lg:hidden">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="rounded-lg border border-[#f2f2f2] p-4 dark:border-zinc-700"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3e8ff] text-[11px] font-semibold text-[#7e22d7]">
                        {getInitials(account.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#181818] dark:text-white">
                          {account.name}
                        </p>
                        <p className="truncate text-xs text-[#5d5d5d] dark:text-gray-400">
                          {account.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${PLAN_STYLES[account.plan] || PLAN_STYLES.ULTIMATE}`}
                    >
                      {account.plan}
                    </span>
                  </div>

                  <div className="mb-2 text-xs text-[#5d5d5d] dark:text-gray-400">
                    {account.disabled ? 'Disabled' : 'Enabled'} · Sub ends{' '}
                    {formatDate(account.subscriptionEndDate)}
                  </div>
                  <p className="mb-3 text-[11px] text-[#5d5d5d] dark:text-gray-400">
                    {formatSampleDataSummary(account.sampleData)}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <ActionChip
                      icon={Copy}
                      label="Copy"
                      onClick={() => handleCopyCredentials(account)}
                      disabled={!!actionLoading}
                    />
                    <ActionChip
                      icon={LogIn}
                      label="Login as"
                      onClick={() => handleLoginAs(account)}
                      disabled={account.disabled || !!actionLoading}
                    />
                    <ActionChip
                      icon={RotateCcw}
                      label="Reset"
                      onClick={() => handleReset(account)}
                      disabled={!!actionLoading}
                    />
                    <StatusToggle
                      enabled={!account.disabled}
                      onClick={() => handleToggle(account)}
                      disabled={!!actionLoading}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="mt-5 rounded-lg border border-[#f2f2f2] bg-white p-5 shadow-[0px_2px_4px_0px_rgba(0,0,0,0.03)] dark:border-zinc-700 dark:bg-zinc-800">
        <p className="text-[14px] font-medium text-[#181818] dark:text-white">
          How to manage UGC demo accounts
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-4 text-[12px] leading-relaxed text-[#5d5d5d] dark:text-gray-300">
          <li>
            Use <strong>Create 3 demo accounts</strong> if none exist yet (Ultimate access + sample
            data).
          </li>
          <li>
            Share demo emails with the shared password (or use <strong>Copy</strong> per creator).
            Role is always <strong>USER</strong> — never admin.
          </li>
          <li>
            Use <strong>Reset</strong> before a new shoot to reseed goals, tasks, habits, and plans.
          </li>
          <li>
            Use <strong>Disable</strong> when a creator finishes; <strong>Enable</strong> to reopen.
          </li>
          <li>
            Use <strong>Login as</strong> to open the creator dashboard (same as Postman login). Sign
            back in as admin when finished.
          </li>
        </ol>
      </div>

      <ConfirmActionModal
        isOpen={!!confirm}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.confirmLabel}
        confirmTone={confirm?.confirmTone}
        loading={!!actionLoading}
        onClose={closeConfirm}
        onConfirm={onConfirm}
      />
    </div>
  );
}

function ActionChip({ icon: Icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1 rounded-md border border-[#e9d5ff] bg-[#faf5ff] px-2 py-1 text-[11px] font-medium text-[#8022fe] hover:bg-[#f3e8ff] disabled:cursor-not-allowed disabled:opacity-40 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-300 dark:hover:bg-violet-950/50"
    >
      <Icon size={12} />
      {label}
    </button>
  );
}

function StatusToggle({ enabled, onClick, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={enabled ? 'Disable demo account' : 'Enable demo account'}
      onClick={onClick}
      disabled={disabled}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        enabled ? 'bg-[#8022fe]' : 'bg-[#d4d4d8]'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
          enabled ? 'translate-x-[18px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}
