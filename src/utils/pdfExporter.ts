import jsPDF from 'jspdf';
import { Expense, Subscription, SavingsGoal, UserProfile } from '../types';

export function generateFinancialReportPDF(
  user: UserProfile,
  expenses: Expense[],
  subscriptions: Subscription[],
  savingsGoals: SavingsGoal[],
  aiSummary?: string
) {
  const doc = new jsPDF();
  const symbol = user.currencySymbol || '$';
  const todayStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Background Header Bar
  doc.setFillColor(15, 23, 42); // dark slate
  doc.rect(0, 0, 210, 36, 'F');

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(6, 182, 212); // Cyan
  doc.text('TRACKSY', 14, 22);

  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('Financial Report & Spending Analysis', 65, 22);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated for: ${user.name} (${user.email})`, 14, 31);
  doc.text(`Date: ${todayStr}`, 150, 31);

  let y = 46;

  // Key Financial Overview Summary Box
  const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount), 0);
  const activeSubs = subscriptions.filter(s => s.status === 'Active');
  const totalSubsMonthly = activeSubs.reduce((acc, s) => acc + Number(s.amount), 0);

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, 182, 28, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, 182, 28, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('SUMMARY SNAPSHOT', 20, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Total Tracked Expenses: ${symbol}${totalExpenses.toFixed(2)} (${expenses.length} records)`, 20, y + 16);
  doc.text(`Monthly Subscriptions Cost: ${symbol}${totalSubsMonthly.toFixed(2)}/mo (${activeSubs.length} active)`, 20, y + 22);
  doc.text(`Monthly Budget Limit: ${symbol}${user.monthlyBudgetLimit.toFixed(2)}`, 110, y + 16);
  doc.text(`Budget Utilization: ${((totalExpenses / user.monthlyBudgetLimit) * 100).toFixed(1)}%`, 110, y + 22);

  y += 36;

  // AI Summary Section if present
  if (aiSummary) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(14, 116, 144);
    doc.text('AI FINANCIAL INSIGHTS', 14, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);

    const splitText = doc.splitTextToSize(aiSummary, 182);
    doc.text(splitText, 14, y);
    y += splitText.length * 5 + 6;
  }

  // Recent Expenses Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text('EXPENSE LOG (TOP RECORDS)', 14, y);
  y += 6;

  // Table Headers
  doc.setFillColor(226, 232, 240);
  doc.rect(14, y, 182, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('DATE', 18, y + 5);
  doc.text('TITLE', 45, y + 5);
  doc.text('CATEGORY', 110, y + 5);
  doc.text('METHOD', 150, y + 5);
  doc.text('AMOUNT', 178, y + 5);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  expenses.slice(0, 12).forEach((e, idx) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 1, 182, 6, 'F');
    }

    doc.setTextColor(51, 65, 85);
    doc.text(e.date || '', 18, y + 3);
    doc.text((e.title || '').substring(0, 32), 45, y + 3);
    doc.text((e.category || '').substring(0, 20), 110, y + 3);
    doc.text((e.paymentMethod || '').substring(0, 16), 150, y + 3);

    doc.setFont('helvetica', 'bold');
    doc.text(`${symbol}${Number(e.amount).toFixed(2)}`, 178, y + 3);
    doc.setFont('helvetica', 'normal');

    y += 6;
  });

  y += 6;

  // Subscriptions Table
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  doc.text('RECURRING SUBSCRIPTIONS', 14, y);
  y += 6;

  doc.setFillColor(226, 232, 240);
  doc.rect(14, y, 182, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('SERVICE NAME', 18, y + 5);
  doc.text('CYCLE', 85, y + 5);
  doc.text('NEXT BILLING', 120, y + 5);
  doc.text('STATUS', 155, y + 5);
  doc.text('AMOUNT', 178, y + 5);
  y += 8;

  doc.setFont('helvetica', 'normal');
  subscriptions.forEach((s) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(s.name, 18, y + 3);
    doc.text(s.billingCycle, 85, y + 3);
    doc.text(s.nextBillingDate, 120, y + 3);
    doc.text(s.status, 155, y + 3);
    doc.setFont('helvetica', 'bold');
    doc.text(`${symbol}${Number(s.amount).toFixed(2)}`, 178, y + 3);
    doc.setFont('helvetica', 'normal');
    y += 6;
  });

  y += 8;

  // Savings Goals Summary
  if (savingsGoals.length > 0) {
    if (y > 240) {
      doc.addPage();
      y = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text('SAVINGS GOALS PROGRESS', 14, y);
    y += 6;

    savingsGoals.forEach((g) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(`${g.name}: ${symbol}${g.currentAmount.toLocaleString()} / ${symbol}${g.targetAmount.toLocaleString()} (${pct}%)`, 18, y + 3);
      doc.setFont('helvetica', 'normal');
      doc.text(`Target Date: ${g.targetDate}`, 130, y + 3);
      y += 6;
    });
  }

  // Footer Disclaimer
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Tracksy Expense Tracker App - Confidential & Personal Financial Document', 14, 288);

  doc.save(`Tracksy_Financial_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
