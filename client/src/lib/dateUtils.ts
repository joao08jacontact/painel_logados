import { format, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

export function getDaysInMonth(date: Date): Date[] {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  
  return eachDayOfInterval({ start, end });
}

export function formatDate(date: Date, formatStr: string = "yyyy-MM-dd"): string {
  return format(date, formatStr, { locale: ptBR });
}

export function formatDateDisplay(date: Date): string {
  return format(date, "dd/MM", { locale: ptBR });
}

export function formatMonthYear(date: Date): string {
  return format(date, "MMMM yyyy", { locale: ptBR });
}

export function getCurrentMonthDates(): { startDate: string; endDate: string } {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  
  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
  };
}
