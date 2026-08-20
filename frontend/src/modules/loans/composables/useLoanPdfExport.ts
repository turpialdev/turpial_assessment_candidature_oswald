import type { Ref } from "vue";
import type { LoanSummary } from "../interfaces";
import { formatMoney } from "../helpers/money";

interface ReconciledTransaction {
  id: number;
  memo: string;
  effective_on: string;
  principalChange: number;
  interestChange: number;
  feesChange: number;
  cashChange: number;
  principalBalance: number;
  interestBalance: number;
  feesBalance: number;
  totalBalance: number;
}

interface FinalBalances {
  principal: number;
  interest: number;
  fees: number;
  total: number;
}

// ─── Theme ───────────────────────────────────────────────────────────────────
const COLOR = {
  primary: [31, 31, 31] as [number, number, number],      // #1f1f1f
  accent: [251, 212, 3] as [number, number, number],       // #fbd403
  headerBg: [30, 41, 59] as [number, number, number],
  headerText: [255, 255, 255] as [number, number, number],
  altRow: [248, 250, 252] as [number, number, number],     // #f8fafc
  white: [255, 255, 255] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],      // #64748b
  border: [226, 232, 240] as [number, number, number],     // #e2e8f0
  positive: [16, 185, 129] as [number, number, number],    // #10b981
  negative: [186, 26, 26] as [number, number, number],     // #ba1a1a
  neutral: [30, 41, 59] as [number, number, number],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatDate = (iso: string): string => {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" });
};

const formatRate = (rate: string | number): string => {
  const n = typeof rate === "number" ? rate : Number(rate);
  return (n * 100).toFixed(2) + "%";
};

const signedColor = (value: number): [number, number, number] => {
  if (value > 0) return COLOR.positive;
  if (value < 0) return COLOR.negative;
  return COLOR.neutral;
};

// ─── Main export function ─────────────────────────────────────────────────────
export const useLoanPdfExport = (
  loan: Ref<LoanSummary | null>,
  reconciledTransactions: Ref<ReconciledTransaction[]>,
  finalBalances: Ref<FinalBalances>,
) => {
  const exportToPdf = async (): Promise<void> => {
    if (!loan.value) return;

    // Lazy-load jsPDF to keep initial bundle lean
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 36;
    let cursorY = 0;

    // ── Cover / Header bar ────────────────────────────────────────────────────
    doc.setFillColor(...COLOR.primary);
    doc.rect(0, 0, pageW, 72, "F");

    // Accent stripe
    doc.setFillColor(...COLOR.accent);
    doc.rect(0, 68, pageW, 4, "F");

    // Logo placeholder text (no external image needed)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...COLOR.white);
    doc.text("TurpialLoans", marginX, 42);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...COLOR.accent);
    doc.text("Loan Statement Report", marginX, 58);

    // Generated date — top right
    const now = new Date();
    const generatedLabel = `Generated: ${now.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    })} at ${now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;
    doc.setFontSize(8);
    doc.setTextColor(...COLOR.muted);
    doc.text(generatedLabel, pageW - marginX, 42, { align: "right" });

    cursorY = 90;

    // ── Loan Info section ─────────────────────────────────────────────────────
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...COLOR.primary);
    doc.text(loan.value.borrower, marginX, cursorY);
    cursorY += 6;

    doc.setDrawColor(...COLOR.accent);
    doc.setLineWidth(2);
    doc.line(marginX, cursorY, marginX + 160, cursorY);
    cursorY += 14;

    // Loan metadata grid (2 columns)
    const meta: [string, string][] = [
      ["Loan ID", `#${loan.value.id}`],
      ["Opened On", formatDate(loan.value.opened_on)],
      ["Principal", formatMoney(loan.value.principal)],
      ["Annual Rate", formatRate(loan.value.annual_rate)],
      ["Fees", formatMoney(loan.value.fees)],
      ["Cached Outstanding", formatMoney(loan.value.outstanding)],
    ];

    const colW = (pageW - marginX * 2) / 3;
    meta.forEach(([label, value], i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = marginX + col * colW;
      const y = cursorY + row * 28;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...COLOR.muted);
      doc.text(label.toUpperCase(), x, y);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...COLOR.primary);
      doc.text(value, x, y + 12);
    });

    cursorY += Math.ceil(meta.length / 3) * 28 + 10;

    // ── Summary Balances cards ─────────────────────────────────────────────────
    const cards: [string, number][] = [
      ["Principal", finalBalances.value.principal],
      ["Interest", finalBalances.value.interest],
      ["Fees", finalBalances.value.fees],
      ["Total Outstanding", finalBalances.value.total],
    ];

    const cardW = (pageW - marginX * 2 - 12 * (cards.length - 1)) / cards.length;
    cursorY += 4;

    cards.forEach(([label, value], i) => {
      const x = marginX + i * (cardW + 12);
      const isTotal = i === cards.length - 1;

      // Card background
      doc.setFillColor(...(isTotal ? COLOR.primary : COLOR.altRow));
      doc.roundedRect(x, cursorY, cardW, 48, 4, 4, "F");

      // Label
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...(isTotal ? COLOR.accent : COLOR.muted));
      doc.text(label.toUpperCase(), x + 10, cursorY + 14);

      // Value
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(...(isTotal ? COLOR.white : signedColor(value)));
      doc.text(formatMoney(value), x + 10, cursorY + 34);
    });

    cursorY += 64;

    // ── Section title ──────────────────────────────────────────────────────────
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...COLOR.primary);
    doc.text("Transaction Ledger", marginX, cursorY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COLOR.muted);
    doc.text(
      `${reconciledTransactions.value.length} transactions`,
      pageW - marginX,
      cursorY,
      { align: "right" },
    );
    cursorY += 10;

    // ── Transaction table ──────────────────────────────────────────────────────
    const tableHead = [
      ["Date", "Description", "Principal Δ", "Interest Δ", "Fees Δ", "Cash Δ", "Principal Bal.", "Interest Bal.", "Fees Bal.", "Total Bal."],
    ];

    const tableBody = reconciledTransactions.value.map((tx) => [
      formatDate(tx.effective_on),
      tx.memo,
      formatMoney(tx.principalChange),
      formatMoney(tx.interestChange),
      formatMoney(tx.feesChange),
      formatMoney(tx.cashChange),
      formatMoney(tx.principalBalance),
      formatMoney(tx.interestBalance),
      formatMoney(tx.feesBalance),
      formatMoney(tx.totalBalance),
    ]);

    autoTable(doc, {
      head: tableHead,
      body: tableBody,
      startY: cursorY,
      margin: { left: marginX, right: marginX },
      styles: {
        fontSize: 7.5,
        cellPadding: { top: 5, bottom: 5, left: 6, right: 6 },
        lineColor: COLOR.border,
        lineWidth: 0.5,
        textColor: COLOR.primary,
        font: "helvetica",
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: COLOR.headerBg,
        textColor: COLOR.headerText,
        fontStyle: "bold",
        halign: "right",
      },
      columnStyles: {
        0: { halign: "left", cellWidth: 52 },  // Date
        1: { halign: "left", cellWidth: "auto" }, // Description
        2: { halign: "right" },
        3: { halign: "right" },
        4: { halign: "right" },
        5: { halign: "right" },
        6: { halign: "right" },
        7: { halign: "right" },
        8: { halign: "right" },
        9: { halign: "right", fontStyle: "bold" },
      },
      alternateRowStyles: { fillColor: COLOR.altRow },
      // Color positive / negative delta cells
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index >= 2 && data.column.index <= 5) {
          const tx = reconciledTransactions.value[data.row.index];
          if (!tx) return;
          const fields: (keyof ReconciledTransaction)[] = [
            "principalChange", "interestChange", "feesChange", "cashChange",
          ];
          const fieldIndex = data.column.index - 2;
          const val = tx[fields[fieldIndex]] as number;
          data.cell.styles.textColor = signedColor(val);
        }
      },
      showFoot: "lastPage",
      foot: [[
        { content: "FINAL BALANCES", colSpan: 6, styles: { halign: "right", fontStyle: "bold", fillColor: COLOR.primary, textColor: COLOR.white } },
        { content: formatMoney(finalBalances.value.principal), styles: { halign: "right", fontStyle: "bold", fillColor: COLOR.primary, textColor: COLOR.white } },
        { content: formatMoney(finalBalances.value.interest), styles: { halign: "right", fontStyle: "bold", fillColor: COLOR.primary, textColor: COLOR.white } },
        { content: formatMoney(finalBalances.value.fees), styles: { halign: "right", fontStyle: "bold", fillColor: COLOR.primary, textColor: COLOR.white } },
        { content: formatMoney(finalBalances.value.total), styles: { halign: "right", fontStyle: "bold", fillColor: COLOR.accent, textColor: COLOR.primary } },
      ]],
    });

    // ── Page footer on every page ─────────────────────────────────────────────
    const totalPages = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFillColor(...COLOR.primary);
      doc.rect(0, pageH - 24, pageW, 24, "F");
      doc.setFontSize(7.5);
      doc.setTextColor(...COLOR.muted);
      doc.text("TurpialLoans — Confidential. For internal use only.", marginX, pageH - 8);
      doc.text(`Page ${p} of ${totalPages}`, pageW - marginX, pageH - 8, { align: "right" });
    }

    // ── Save ──────────────────────────────────────────────────────────────────
    const filename = `loan-statement-${loan.value.id}-${loan.value.borrower.replace(/\s+/g, "-").toLowerCase()}.pdf`;
    doc.save(filename);
  };

  return { exportToPdf };
};
