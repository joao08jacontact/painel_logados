import * as XLSX from "xlsx";
import type { Operator, AttendanceRecord, AttendanceStatus } from "@shared/schema";
import { getStatusDisplayName } from "./statusUtils";
import { getDaysInMonth, formatDateDisplay, formatDate } from "./dateUtils";

export function exportAttendanceToExcel(
  operators: Operator[],
  attendanceMap: Record<string, Record<string, AttendanceStatus>>,
  currentMonth: Date,
  leaderMap: Record<string, string> = {}
) {
  const days = getDaysInMonth(currentMonth);

  // Create headers
  const headers = [
    "Nome",
    "Código",
    "Líder",
    "Operação",
    "Turno",
    ...days.map((day) => formatDateDisplay(day)),
  ];

  // Create rows
  const rows = operators.map((operator) => {
    const leaderName = operator.leaderId ? leaderMap[operator.leaderId] || operator.leaderId : "-";
    const row: any[] = [
      operator.name,
      operator.code,
      leaderName,
      operator.operation,
      operator.shift,
    ];

    // Add attendance status for each day
    days.forEach((day) => {
      const dateStr = formatDate(day);
      const status = attendanceMap[operator.id]?.[dateStr];
      row.push(status ? getStatusDisplayName(status) : "-");
    });

    return row;
  });

  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);

  // Set column widths
  const colWidths = [
    { wch: 25 }, // Nome
    { wch: 12 }, // Código
    { wch: 20 }, // Líder
    { wch: 18 }, // Operação
    { wch: 12 }, // Turno
    ...days.map(() => ({ wch: 8 })), // Days
  ];
  worksheet["!cols"] = colWidths;

  // Create workbook and add worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Presença");

  // Generate file name with current month
  const monthYear = formatDate(currentMonth, "yyyy-MM");
  const fileName = `presenca_${monthYear}.xlsx`;

  // Save file
  XLSX.writeFile(workbook, fileName);
}
