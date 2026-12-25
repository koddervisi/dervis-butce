import type { CategoryId } from './utils/budgetMath';

export type Lang = 'tr' | 'en';

export function detectInitialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const s = localStorage.getItem('dervis-butce-lang');
    if (s === 'en' || s === 'tr') return s;
  } catch {}
  return 'tr';
}

export const I18N: Record<
  Lang,
  {
    brand: string;
    tagline: string;
    privacy: string;
    totalIncome: string;
    totalExpense: string;
    netLeft: string;
    savingsRate: string;
    demoFamily: string;
    demoShop: string;
    addTitle: string;
    incomeBtn: string;
    expenseBtn: string;
    itemPlaceholder: string;
    amountPlaceholder: string;
    installmentPlaceholder: string;
    addBtn: string;
    breakdownTitle: string;
    ledgerTitle: string;
    pdfBtn: string;
    jsonBtn: string;
    clearBtn: string;
    savedToast: string;
    reportTitle: string;
    categories: Record<CategoryId, string>;
  }
> = {
  tr: {
    brand: 'Derviş Bütçe',
    tagline: 'Banka Şifresiz Aile & Esnaf Bütçe Planlayıcı',
    privacy: '0 BYTE · BANKA ŞİFRESİZ',
    totalIncome: 'TOPLAM GELİR',
    totalExpense: 'TOPLAM GİDER',
    netLeft: 'AY SONU KALAN',
    savingsRate: 'TASARRUF ORANI',
    demoFamily: 'Örnek Aile Bütçesi',
    demoShop: 'Örnek Esnaf Bütçesi',
    addTitle: 'YENİ KALEM EKLE',
    incomeBtn: '+ Gelir',
    expenseBtn: '− Gider / Taksit',
    itemPlaceholder: 'Açıklama (örn. Elektrik Faturası)',
    amountPlaceholder: 'Tutar (₺)',
    installmentPlaceholder: 'Taksit (isteğe bağlı, örn. 3/12)',
    addBtn: 'Kalemi Ekle',
    breakdownTitle: 'GİDER DAĞILIMI',
    ledgerTitle: 'AYLIK GELİR · GİDER · TAKSİT LİSTESİ',
    pdfBtn: 'Grafikli PDF Rapor',
    jsonBtn: 'JSON Yedek',
    clearBtn: 'Temizle',
    savedToast: 'Rapor indirildi · 0 byte sunucu',
    reportTitle: 'Aylık Aile & Esnaf Bütçe Raporu',
    categories: {
      salary: 'Maaş / Ek Gelir',
      shop_sales: 'Esnaf / Ciro',
      rent: 'Kira & Aidat',
      bills: 'Faturalar',
      market: 'Market & Mutfak',
      installment: 'Kredi & Taksit',
      health_edu: 'Eğitim & Sağlık',
      other: 'Diğer',
    },
  },
  en: {
    brand: 'Dervis Budget',
    tagline: 'Zero-Login Family & Small Business Budget Planner',
    privacy: '0 BYTE · NO BANK LOGIN',
    totalIncome: 'TOTAL INCOME',
    totalExpense: 'TOTAL EXPENSE',
    netLeft: 'NET REMAINING',
    savingsRate: 'SAVINGS RATE',
    demoFamily: 'Family Demo',
    demoShop: 'Shop Demo',
    addTitle: 'ADD ENTRY',
    incomeBtn: '+ Income',
    expenseBtn: '− Expense',
    itemPlaceholder: 'Description (e.g. Utility Bill)',
    amountPlaceholder: 'Amount',
    installmentPlaceholder: 'Installment (optional, e.g. 3/12)',
    addBtn: 'Add Entry',
    breakdownTitle: 'EXPENSE BREAKDOWN',
    ledgerTitle: 'MONTHLY LEDGER & INSTALLMENTS',
    pdfBtn: 'Visual PDF Report',
    jsonBtn: 'JSON Backup',
    clearBtn: 'Clear',
    savedToast: 'Downloaded · 0 byte server',
    reportTitle: 'Monthly Family & Business Budget Report',
    categories: {
      salary: 'Salary / Income',
      shop_sales: 'Business Revenue',
      rent: 'Rent & Dues',
      bills: 'Utilities & Bills',
      market: 'Groceries',
      installment: 'Installments',
      health_edu: 'Health & Education',
      other: 'Other',
    },
  },
};
