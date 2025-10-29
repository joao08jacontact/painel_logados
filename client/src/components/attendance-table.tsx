import { useState } from "react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Filter, X, Download } from "lucide-react";
import { getDaysInMonth, formatDateDisplay } from "@/lib/dateUtils";
import { getStatusColor, getStatusAbbreviation, getStatusDisplayName } from "@/lib/statusUtils";
import { exportAttendanceToExcel } from "@/lib/exportUtils";
import { attendanceStatuses, type AttendanceStatus, type Operator } from "@shared/schema";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface AttendanceTableProps {
  operators: Operator[];
  attendanceMap: Record<string, Record<string, AttendanceStatus>>;
  onStatusChange: (operatorId: string, date: string, status: AttendanceStatus) => void;
  onAddOperator: () => void;
  currentMonth: Date;
  leaderMap?: Record<string, string>; // Maps leader IDs to names
}

export function AttendanceTable({
  operators,
  attendanceMap,
  onStatusChange,
  onAddOperator,
  currentMonth,
  leaderMap = {},
}: AttendanceTableProps) {
  const { toast } = useToast();
  const [filters, setFilters] = useState({
    operatorName: "",
    leaderName: "",
    operation: "",
    shift: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  const days = getDaysInMonth(currentMonth);

  const filteredOperators = operators.filter((op) => {
    if (filters.operatorName && !op.name.toLowerCase().includes(filters.operatorName.toLowerCase())) {
      return false;
    }
    if (filters.leaderName) {
      const leaderName = op.leaderId ? leaderMap[op.leaderId] : "";
      if (!leaderName || !leaderName.toLowerCase().includes(filters.leaderName.toLowerCase())) {
        return false;
      }
    }
    if (filters.operation && !op.operation.toLowerCase().includes(filters.operation.toLowerCase())) {
      return false;
    }
    if (filters.shift && !op.shift.toLowerCase().includes(filters.shift.toLowerCase())) {
      return false;
    }
    return true;
  });

  const clearFilters = () => {
    setFilters({
      operatorName: "",
      leaderName: "",
      operation: "",
      shift: "",
    });
  };

  const handleExport = () => {
    exportAttendanceToExcel(filteredOperators, attendanceMap, currentMonth, leaderMap);
    toast({
      title: "Exportado com sucesso",
      description: "O arquivo foi baixado para seu computador",
    });
  };

  const getStatusCounts = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const counts: Record<string, number> = {};

    filteredOperators.forEach((op) => {
      const status = attendanceMap[op.id]?.[dateStr];
      if (status) {
        counts[status] = (counts[status] || 0) + 1;
      }
    });

    return counts;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-semibold">Controle de Presença</h3>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            data-testid="button-toggle-filters"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button
            size="sm"
            onClick={onAddOperator}
            data-testid="button-add-operator"
          >
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Operador
          </Button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 p-4 bg-muted/30 rounded-lg border">
          <Input
            placeholder="Nome do operador"
            value={filters.operatorName}
            onChange={(e) => setFilters({ ...filters, operatorName: e.target.value })}
            className="w-48"
            data-testid="filter-operator-name"
          />
          <Input
            placeholder="Nome do líder"
            value={filters.leaderName}
            onChange={(e) => setFilters({ ...filters, leaderName: e.target.value })}
            className="w-48"
            data-testid="filter-leader-name"
          />
          <Input
            placeholder="Operação"
            value={filters.operation}
            onChange={(e) => setFilters({ ...filters, operation: e.target.value })}
            className="w-48"
            data-testid="filter-operation"
          />
          <Input
            placeholder="Turno"
            value={filters.shift}
            onChange={(e) => setFilters({ ...filters, shift: e.target.value })}
            className="w-48"
            data-testid="filter-shift"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            data-testid="button-clear-filters"
          >
            <X className="h-4 w-4 mr-2" />
            Limpar
          </Button>
        </div>
      )}

      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky left-0 z-10 bg-card min-w-[200px]">
                  Nome
                </TableHead>
                <TableHead className="min-w-[100px]">Código</TableHead>
                <TableHead className="min-w-[150px]">Líder</TableHead>
                <TableHead className="min-w-[150px]">Operação</TableHead>
                <TableHead className="min-w-[100px]">Turno</TableHead>
                {days.map((day) => (
                  <TableHead
                    key={day.toISOString()}
                    className="text-center min-w-[80px] text-xs"
                  >
                    {formatDateDisplay(day)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOperators.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5 + days.length} className="text-center py-8 text-muted-foreground">
                    Nenhum operador encontrado. Clique em "Adicionar Operador" para começar.
                  </TableCell>
                </TableRow>
              ) : (
                filteredOperators.map((operator) => (
                  <TableRow key={operator.id} data-testid={`operator-row-${operator.id}`}>
                    <TableCell className="sticky left-0 z-10 bg-card font-medium">
                      {operator.name}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{operator.code}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {operator.leaderId ? leaderMap[operator.leaderId] || operator.leaderId : "-"}
                    </TableCell>
                    <TableCell className="text-sm">{operator.operation}</TableCell>
                    <TableCell className="text-sm">{operator.shift}</TableCell>
                    {days.map((day) => {
                      const dateStr = format(day, "yyyy-MM-dd");
                      const status = attendanceMap[operator.id]?.[dateStr];

                      return (
                        <TableCell key={day.toISOString()} className="p-2">
                          <Select
                            value={status || ""}
                            onValueChange={(value) =>
                              onStatusChange(operator.id, dateStr, value as AttendanceStatus)
                            }
                          >
                            <SelectTrigger
                              className={cn(
                                "h-8 text-xs border",
                                status ? getStatusColor(status) : "bg-muted/30"
                              )}
                              data-testid={`status-select-${operator.id}-${dateStr}`}
                            >
                              <SelectValue
                                placeholder="-"
                                className="text-xs"
                              >
                                {status ? getStatusAbbreviation(status) : "-"}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              {attendanceStatuses.map((s) => (
                                <SelectItem key={s} value={s}>
                                  <div className="flex items-center gap-2">
                                    <Badge
                                      variant="outline"
                                      className={cn("text-xs", getStatusColor(s))}
                                    >
                                      {getStatusAbbreviation(s)}
                                    </Badge>
                                    <span className="text-xs">{getStatusDisplayName(s)}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              )}
              
              {/* Totals Row */}
              {filteredOperators.length > 0 && (
                <TableRow className="bg-muted/50 font-medium sticky bottom-0">
                  <TableCell colSpan={5} className="text-sm">
                    Total por dia
                  </TableCell>
                  {days.map((day) => {
                    const counts = getStatusCounts(day);
                    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

                    return (
                      <TableCell
                        key={day.toISOString()}
                        className="text-center text-xs"
                        data-testid={`day-total-${format(day, "yyyy-MM-dd")}`}
                      >
                        {total > 0 ? total : "-"}
                      </TableCell>
                    );
                  })}
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
