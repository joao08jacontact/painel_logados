import type { AttendanceStatus } from "@shared/schema";
import { statusDisplayNames } from "@shared/schema";

export function getStatusColor(status: AttendanceStatus): string {
  const colorMap: Record<AttendanceStatus, string> = {
    present: "bg-status-present/10 text-status-present border-status-present/30",
    home_office: "bg-status-homeOffice/10 text-status-homeOffice border-status-homeOffice/30",
    unjustified_absence: "bg-status-unjustified/10 text-status-unjustified border-status-unjustified/30",
    medical_leave: "bg-status-medical/10 text-status-medical border-status-medical/30",
    compensated_absence: "bg-status-compensated/10 text-status-compensated border-status-compensated/30",
    terminated: "bg-status-terminated/10 text-status-terminated border-status-terminated/30",
    leave_of_absence: "bg-status-leave/10 text-status-leave border-status-leave/30",
    vacation: "bg-status-vacation/10 text-status-vacation border-status-vacation/30",
    dispensation: "bg-status-dispensation/10 text-status-dispensation border-status-dispensation/30",
  };
  
  return colorMap[status] || "bg-muted text-muted-foreground";
}

export function getStatusAbbreviation(status: AttendanceStatus): string {
  const abbrevMap: Record<AttendanceStatus, string> = {
    present: "P",
    home_office: "HO",
    unjustified_absence: "FI",
    medical_leave: "A",
    compensated_absence: "FC",
    terminated: "D",
    leave_of_absence: "AF",
    vacation: "F",
    dispensation: "DP",
  };
  
  return abbrevMap[status] || "-";
}

export function getStatusDisplayName(status: AttendanceStatus): string {
  return statusDisplayNames[status] || status;
}

export function calculateMetrics(attendanceData: Array<{ status: AttendanceStatus }>) {
  const total = attendanceData.length;
  
  if (total === 0) {
    return {
      totalAbsences: 0,
      totalPresent: 0,
      presenceRate: 0,
      absenceRate: 0,
    };
  }
  
  const absences = attendanceData.filter(
    (record) => 
      record.status === "unjustified_absence" || 
      record.status === "medical_leave"
  ).length;
  
  const present = attendanceData.filter(
    (record) => 
      record.status === "present" || 
      record.status === "home_office" || 
      record.status === "compensated_absence" ||
      record.status === "dispensation"
  ).length;
  
  return {
    totalAbsences: absences,
    totalPresent: present,
    presenceRate: Math.round((present / total) * 100),
    absenceRate: Math.round((absences / total) * 100),
  };
}
