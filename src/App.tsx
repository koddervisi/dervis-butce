import { useEffect, useMemo, useState } from 'react';
import { Check, Download, FileText, PlusCircle, ShieldCheck, Sparkles, Trash2, Wallet } from 'lucide-react';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  formatTry,
  summarizeBudget,
  type BudgetEntry,
  type CategoryId,
  type EntryKind,
} from './utils/budgetMath';
import { exportBudgetReportPdf } from './utils/budgetReportPdf';

const DEMO_FAMILY: BudgetEntry[] = [
  { id: 'f1', kind: 'income', category: 'salary', title: 'Hane Maaş Geliri', amount: 72000 },
  { id: 'f2', kind: 'income', category: 'salary', title: 'Ek Freelance Gelir', amount: 14000 },
  { id: 'f3', kind: 'expense', category: 'rent', title: 'Ev Kirası + Aidat', amount: 24500 },
  { id: 'f4', kind: 'expense', category: 'market', title: 'Aylık Market & Pazar', amount: 16500 },
  { id: 'f5', kind: 'expense', category: 'bills', title: 'Elektrik · Su · Doğalgaz · İnternet', amount: 6400 },
  { id: 'f6', kind: 'expense', category: 'installment', title: 'Çamaşır Makinesi Taksidi', amount: 4800, installmentText: '4/9' },
  { id: 'f7', kind: 'expense', category: 'health_edu', title: 'Okul Servis & Kurs', amount: 7200 },
];

const DEMO_SHOP: BudgetEntry[] = [
  { id: 's1', kind: 'income', category: 'shop_sales', title: 'Aylık Dükkan Satış Cirosu', amount: 185000 },
  { id: 's2', kind: 'expense', category: 'rent', title: 'Dükkan Kira + Stopaj', amount: 34000 },
  { id: 's3', kind: 'expense', category: 'market', title: 'Toptancı Malzeme Alımı', amount: 78000 },
  { id: 's4', kind: 'expense', category: 'bills', title: 'Elektrik + POS + İnternet', amount: 11500 },
  { id: 's5', kind: 'expense', category: 'installment', title: 'Esnaf Kredisi Taksidi', amount: 18500, installmentText: '7/24' },
];

const STORAGE_KEY = 'dervis-butce-entries-v1';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [entries, setEntries] = useState<BudgetEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEMO_FAMILY;
  });

  const [kind, setKind] = useState<EntryKind>('expense');
  const [category, setCategory] = useState<CategoryId>('bills');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [installment, setInstallment] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = I18N[lang];
  const summary = useMemo(() => summarizeBudget(entries), [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {}
  }, [entries]);

  const handleLang = (next: Lang) => {
    setLang(next);
    try { localStorage.setItem('dervis-butce-lang', next); } catch {}
    const u = new URL(window.location.href);
    u.searchParams.set('lang', next);
    window.history.replaceState({}, '', u.toString());
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !Number.isFinite(num) || num <= 0) return;
    setEntries((prev) => [
      {
        id: `e-${Date.now()}`,
        kind,
        category,
        title: title.trim(),
        amount: num,
        installmentText: installment.trim() || undefined,
      },
      ...prev,
    ]);
    setTitle('');
    setAmount('');
    setInstallment('');
  };

  const handleExportPdf = async () => {
    setBusy(true);
    try {
      const bytes = await exportBudgetReportPdf(t.reportTitle, entries, summary, t.categories, lang);
      const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      triggerDownload(new Blob([ab], { type: 'application/pdf' }), 'dervis-butce-raporu.pdf');
      setToast(t.savedToast);
      setTimeout(() => setToast(null), 2400);
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), entries }, null, 2)], {
      type: 'application/json',
    });
    triggerDownload(blob, 'dervis-butce-yedek.json');
    setToast(t.savedToast);
    setTimeout(() => setToast(null), 2400);
  };

  const catOptions: CategoryId[] =
    kind === 'income'
      ? ['salary', 'shop_sales', 'other']
      : ['rent', 'bills', 'market', 'installment', 'health_edu', 'other'];

  return (
    <div className="studio-grid-bg flex h-screen flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#09090b]/85 px-4 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-zinc-100">{t.brand}</div>
            <div className="font-mono text-[10px] text-zinc-400">{t.tagline}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toast && (
            <span data-testid="toast-saved" className="flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <Check className="h-3 w-3" /> {toast}
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.privacy}
          </span>
          <div className="flex rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-[10px]">
            {(['tr', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => handleLang(l)}
                className={`rounded-md px-2 py-0.5 font-bold uppercase ${
                  lang === l ? 'bg-emerald-400 text-zinc-950' : 'text-zinc-400'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[980px] flex-1 flex-col gap-2.5 p-3">
        {/* Top 4 KPI strip */}
        <section className="grid shrink-0 grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-emerald-500/25 bg-[#111216] px-3 py-2">
            <div className="font-mono text-[10px] font-bold text-zinc-400">{t.totalIncome}</div>
            <div data-testid="kpi-income" className="mt-0.5 font-mono text-lg font-extrabold text-emerald-400">
              {formatTry(summary.totalIncome, lang)}
            </div>
          </div>
          <div className="rounded-xl border border-rose-500/25 bg-[#111216] px-3 py-2">
            <div className="font-mono text-[10px] font-bold text-zinc-400">{t.totalExpense}</div>
            <div data-testid="kpi-expense" className="mt-0.5 font-mono text-lg font-extrabold text-rose-400">
              {formatTry(summary.totalExpense, lang)}
            </div>
          </div>
          <div className="rounded-xl border border-sky-500/25 bg-[#111216] px-3 py-2">
            <div className="font-mono text-[10px] font-bold text-zinc-400">{t.netLeft}</div>
            <div
              data-testid="kpi-net"
              className={`mt-0.5 font-mono text-lg font-extrabold ${
                summary.netBalance >= 0 ? 'text-sky-300' : 'text-rose-400'
              }`}
            >
              {formatTry(summary.netBalance, lang)}
            </div>
          </div>
          <div className="rounded-xl border border-amber-500/25 bg-[#111216] px-3 py-2">
            <div className="font-mono text-[10px] font-bold text-zinc-400">{t.savingsRate}</div>
            <div className="mt-0.5 font-mono text-lg font-extrabold text-amber-300">
              %{summary.savingsRatePct}
            </div>
          </div>
        </section>

        {/* Bottom 2-column workspace */}
        <div className="grid min-h-0 flex-1 grid-cols-[330px_1fr] gap-2.5">
          {/* Left: Add Entry + Demo Presets + Export */}
          <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216] p-3">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="btn-demo-family"
                  onClick={() => setEntries(DEMO_FAMILY)}
                  className="flex items-center justify-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/12 px-2 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/20"
                >
                  <Sparkles className="h-3 w-3" /> {t.demoFamily}
                </button>
                <button
                  type="button"
                  data-testid="btn-demo-shop"
                  onClick={() => setEntries(DEMO_SHOP)}
                  className="flex items-center justify-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/12 px-2 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/20"
                >
                  <Sparkles className="h-3 w-3" /> {t.demoShop}
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-2 border-t border-white/10 pt-2.5">
                <div className="font-mono text-[10px] font-bold tracking-wider text-zinc-400">{t.addTitle}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="kind-income"
                    onClick={() => { setKind('income'); setCategory('salary'); }}
                    className={`rounded-lg border py-1.5 text-xs font-bold ${
                      kind === 'income' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-white/10 bg-[#09090b] text-zinc-400'
                    }`}
                  >
                    {t.incomeBtn}
                  </button>
                  <button
                    type="button"
                    data-testid="kind-expense"
                    onClick={() => { setKind('expense'); setCategory('bills'); }}
                    className={`rounded-lg border py-1.5 text-xs font-bold ${
                      kind === 'expense' ? 'border-rose-400 bg-rose-500/20 text-rose-200' : 'border-white/10 bg-[#09090b] text-zinc-400'
                    }`}
                  >
                    {t.expenseBtn}
                  </button>
                </div>

                <select
                  data-testid="select-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 text-xs font-semibold text-zinc-100 outline-none focus:border-emerald-400"
                >
                  {catOptions.map((c) => (
                    <option key={c} value={c}>{t.categories[c]}</option>
                  ))}
                </select>

                <input
                  type="text"
                  data-testid="input-title"
                  placeholder={t.itemPlaceholder}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-emerald-400"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    min="1"
                    data-testid="input-amount"
                    placeholder={t.amountPlaceholder}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-400"
                  />
                  <input
                    type="text"
                    data-testid="input-installment"
                    placeholder={t.installmentPlaceholder}
                    value={installment}
                    onChange={(e) => setInstallment(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-400"
                  />
                </div>
                <button
                  type="submit"
                  data-testid="btn-add-entry"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                >
                  <PlusCircle className="h-4 w-4" /> {t.addBtn}
                </button>
              </form>
            </div>

            <div className="space-y-1.5 border-t border-white/10 pt-2.5">
              <button
                type="button"
                data-testid="btn-export-pdf"
                disabled={busy}
                onClick={handleExportPdf}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 hover:bg-amber-300"
              >
                <FileText className="h-4 w-4" /> {t.pdfBtn}
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="btn-export-json"
                  onClick={handleExportJson}
                  className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#09090b] py-1.5 text-[11px] font-bold text-zinc-200 hover:border-emerald-400/50"
                >
                  <Download className="h-3.5 w-3.5" /> {t.jsonBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setEntries([])}
                  className="rounded-lg border border-white/10 bg-[#09090b] py-1.5 text-[11px] font-bold text-zinc-400 hover:text-rose-400"
                >
                  {t.clearBtn}
                </button>
              </div>
            </div>
          </aside>

          {/* Right: Visual Breakdown + Ledger */}
          <section className="flex min-h-0 flex-col gap-2.5">
            {/* Expense Category Bar Breakdown */}
            <div className="shrink-0 rounded-2xl border border-white/10 bg-[#111216] p-3">
              <div className="mb-2 font-mono text-[10px] font-bold tracking-wider text-zinc-400">
                {t.breakdownTitle}
              </div>
              <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-zinc-900">
                {summary.expenseSlices.map((sl) => (
                  <div
                    key={sl.category}
                    style={{ width: `${Math.max(2, sl.pct)}%`, backgroundColor: sl.color }}
                    title={`${t.categories[sl.category]}: ${sl.pct}%`}
                  />
                ))}
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {summary.expenseSlices.slice(0, 6).map((sl) => (
                  <div key={sl.category} className="flex items-center justify-between rounded-lg border border-white/5 bg-[#09090b] px-2 py-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: sl.color }} />
                      <span className="truncate text-[10px] font-semibold text-zinc-300">{t.categories[sl.category]}</span>
                    </div>
                    <span className="ml-1 shrink-0 font-mono text-[10px] font-bold text-zinc-100">%{sl.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scrollable Ledger */}
            <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/10 bg-[#111216] p-3">
              <div className="mb-2 font-mono text-[10px] font-bold tracking-wider text-zinc-400">
                {t.ledgerTitle} ({entries.length})
              </div>
              <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                {entries.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between rounded-xl border border-white/8 bg-[#09090b] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-bold text-zinc-100">{e.title}</span>
                        {e.installmentText && (
                          <span className="rounded-md border border-violet-400/35 bg-violet-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-violet-300">
                            {e.installmentText}
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-zinc-500">{t.categories[e.category]}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span
                        className={`font-mono text-xs font-extrabold ${
                          e.kind === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {e.kind === 'income' ? '+' : '−'}
                        {formatTry(e.amount, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEntries((prev) => prev.filter((x) => x.id !== e.id))}
                        className="text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
