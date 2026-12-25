import { PDFDocument } from 'pdf-lib';
import { formatTry, type BudgetEntry, type BudgetSummary, type CategoryId } from './budgetMath';

export async function exportBudgetReportPdf(
  title: string,
  entries: BudgetEntry[],
  summary: BudgetSummary,
  catLabels: Record<CategoryId, string>,
  lang: 'tr' | 'en',
): Promise<Uint8Array> {
  // Render crisp 1654x2339 (200 DPI A4) canvas so Turkish glyphs render 100% natively
  const W = 1654;
  const H = 2339;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(0, 0, W, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 96, 112);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  const dateStr = new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US');
  ctx.fillText(`Derviş Bütçe · ${dateStr} · 0 Byte Sunucu`, 96, 164);

  // 3 KPI Cards
  const kpis = [
    { lbl: lang === 'tr' ? 'TOPLAM GELİR' : 'TOTAL INCOME', val: formatTry(summary.totalIncome, lang), col: '#059669' },
    { lbl: lang === 'tr' ? 'TOPLAM GİDER' : 'TOTAL EXPENSE', val: formatTry(summary.totalExpense, lang), col: '#e11d48' },
    { lbl: lang === 'tr' ? 'AY SONU KALAN' : 'NET BALANCE', val: `${formatTry(summary.netBalance, lang)} (%${summary.savingsRatePct})`, col: summary.netBalance >= 0 ? '#0284c7' : '#e11d48' },
  ];
  kpis.forEach((k, idx) => {
    const x = 96 + idx * 498;
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 260, 468, 175, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(k.lbl, x + 32, 318);

    ctx.fillStyle = k.col;
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k.val, x + 32, 388);
  });

  // Expense Breakdown Bar Chart
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'tr' ? 'Gider Kategori Dağılımı' : 'Expense Breakdown', 96, 520);

  let y = 568;
  for (const slice of summary.expenseSlices.slice(0, 6)) {
    ctx.fillStyle = '#334155';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(catLabels[slice.category], 96, y + 30);

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(440, y, 820, 40, 10);
    ctx.fill();

    ctx.fillStyle = slice.color;
    ctx.beginPath();
    ctx.roundRect(440, y, Math.max(24, (820 * slice.pct) / 100), 40, 10);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(`${formatTry(slice.total, lang)} (%${slice.pct})`, 1290, y + 30);
    y += 66;
  }

  // Ledger Table
  const tableTop = Math.max(1020, y + 50);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'tr' ? 'Gelir, Gider & Taksit Dökümü' : 'Ledger Entries', 96, tableTop);

  let ry = tableTop + 56;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(96, ry - 34, W - 192, 52);
  ctx.fillStyle = '#475569';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'tr' ? 'KALEM' : 'ITEM', 116, ry);
  ctx.fillText(lang === 'tr' ? 'KATEGORİ' : 'CATEGORY', 760, ry);
  ctx.fillText(lang === 'tr' ? 'TUTAR' : 'AMOUNT', 1320, ry);
  ry += 56;

  for (const e of entries.slice(0, 16)) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    const label = e.installmentText ? `${e.title} (${e.installmentText})` : e.title;
    ctx.fillText(label, 116, ry);

    ctx.fillStyle = '#64748b';
    ctx.fillText(catLabels[e.category], 760, ry);

    ctx.fillStyle = e.kind === 'income' ? '#059669' : '#e11d48';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(`${e.kind === 'income' ? '+' : '-'}${formatTry(e.amount, lang)}`, 1320, ry);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(96, ry + 18);
    ctx.lineTo(W - 96, ry + 18);
    ctx.stroke();
    ry += 58;
  }

  const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', 0.92));
  const jpgBytes = new Uint8Array(await blob.arrayBuffer());
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const jpg = await pdf.embedJpg(jpgBytes);
  page.drawImage(jpg, { x: 0, y: 0, width: 595.28, height: 841.89 });
  return pdf.save();
}
