import { jsPDF } from 'jspdf';
import type { TransactionResponse } from '../../api/types';
import { formatCurrency, formatDate } from './formatters';

export function downloadTransactionReceipt(
  tx: TransactionResponse,
  holderEmail?: string
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const isDeposit = tx.type === 'DEPOSIT';
  const title = isDeposit ? 'Comprobante de Depósito' : 'Comprobante de Transferencia';

  // Encabezado bancario
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(52, 211, 153); // emerald-400
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MiniBank', 20, 22);

  doc.setTextColor(226, 232, 240); // slate-200
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Comprobante Electrónico de Operación', 20, 29);

  // Título y estado
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 20, 52);

  doc.setTextColor(5, 150, 105); // emerald-600
  doc.setFontSize(10);
  doc.text('ESTADO: COMPLETADA', 20, 59);

  // Caja destacada de monto
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.roundedRect(20, 67, 170, 26, 3, 3, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('IMPORTE DE LA OPERACIÓN', 26, 75);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(formatCurrency(tx.amount, tx.currency), 26, 86);

  // Detalle tabular
  const rows: [string, string][] = [
    ['Número de operación', `OP-${String(tx.id).padStart(8, '0')}`],
    ['Fecha y hora', formatDate(tx.createdAt)],
    ['Tipo de movimiento', isDeposit ? 'Depósito en cuenta' : 'Transferencia entre cuentas'],
    ['Moneda', tx.currency],
    ...(tx.fromAccountId !== null
      ? [['Cuenta origen', `Caja de Ahorro #${tx.fromAccountId}`] as [string, string]]
      : []),
    ['Cuenta destino', `Caja de Ahorro #${tx.toAccountId}`],
    ...(holderEmail ? [['Titular solicitante', holderEmail] as [string, string]] : []),
  ];

  let y = 108;
  doc.setFontSize(10);

  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(label, 20, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(value, 190, y, { align: 'right' });

    doc.setDrawColor(241, 245, 249);
    doc.line(20, y + 3, 190, y + 3);
    y += 11;
  });

  // Pie de comprobante
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Documento generado automáticamente por MiniBank. Conservá este comprobante para tu control.',
    20,
    275
  );

  doc.save(`comprobante-minibank-${tx.id}.pdf`);
}