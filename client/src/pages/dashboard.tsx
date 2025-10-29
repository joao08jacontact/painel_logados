import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { MetricCard } from "@/components/metric-card";
import { AttendanceTable } from "@/components/attendance-table";
import {
  Users,
  UserX,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatMonthYear, formatDate } from "@/lib/dateUtils";
import type { Operator, AttendanceRecord, AttendanceStatus, User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAddOperator, setShowAddOperator] = useState(false);
  const [newOperator, setNewOperator] = useState({
    name: "",
    code: "",
    operation: "",
    shift: "",
  });
  const { toast } = useToast();

  const startDate = formatDate(startOfMonth(currentMonth));
  const endDate = formatDate(endOfMonth(currentMonth));

  // Fetch operators
  const { data: operators = [], isLoading: isLoadingOperators } = useQuery<Operator[]>({
    queryKey: ["/api/operators"],
  });

  // Fetch all users to build leader map (for displaying leader names)
  // Note: This endpoint is only accessible to admins, but we fetch it optimistically
  // Leaders will see a 403, but the query won't fail - it will just return empty array
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    retry: false, // Don't retry if not admin
    meta: {
      errorMessage: "", // Suppress error toasts for unauthorized access
    },
  });

  // Fetch attendance records
  const { data: attendanceRecords = [], isLoading: isLoadingAttendance } = useQuery<AttendanceRecord[]>({
    queryKey: [`/api/attendance?startDate=${startDate}&endDate=${endDate}`],
  });

  // Fetch metrics
  const { data: metrics, isLoading: isLoadingMetrics } = useQuery<{
    totalOperators: number;
    totalAbsences: number;
    presenceRate: number;
    activeAlerts: number;
  }>({
    queryKey: [`/api/metrics?startDate=${startDate}&endDate=${endDate}`],
  });

  // Create attendance mutation with optimistic updates
  const attendanceMutation = useMutation({
    mutationFn: async (data: { operatorId: string; date: string; status: AttendanceStatus }) => {
      return await apiRequest("POST", "/api/attendance", data);
    },
    onMutate: async (newRecord) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: [`/api/attendance?startDate=${startDate}&endDate=${endDate}`] });

      // Snapshot the previous value
      const previousRecords = queryClient.getQueryData<AttendanceRecord[]>([
        `/api/attendance?startDate=${startDate}&endDate=${endDate}`,
      ]);

      // Optimistically update the cache
      queryClient.setQueryData<AttendanceRecord[]>(
        [`/api/attendance?startDate=${startDate}&endDate=${endDate}`],
        (old = []) => {
          // Check if record exists
          const existingIndex = old.findIndex(
            (r) => r.operatorId === newRecord.operatorId && r.date === newRecord.date
          );

          if (existingIndex >= 0) {
            // Update existing record
            const updated = [...old];
            updated[existingIndex] = { ...updated[existingIndex], status: newRecord.status };
            return updated;
          } else {
            // Add new record
            return [
              ...old,
              {
                id: `temp-${Date.now()}`,
                operatorId: newRecord.operatorId,
                date: newRecord.date,
                status: newRecord.status,
                notes: null,
                createdAt: new Date(),
                updatedAt: new Date(),
              } as AttendanceRecord,
            ];
          }
        }
      );

      return { previousRecords };
    },
    onError: (error: Error, _variables, context) => {
      // Rollback on error
      if (context?.previousRecords) {
        queryClient.setQueryData(
          [`/api/attendance?startDate=${startDate}&endDate=${endDate}`],
          context.previousRecords
        );
      }

      if (isUnauthorizedError(error)) {
        toast({
          title: "Não autorizado",
          description: "Você foi desconectado. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Não foi possível salvar a presença. Tente novamente.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      // Refetch after mutation
      queryClient.invalidateQueries({ queryKey: [`/api/attendance?startDate=${startDate}&endDate=${endDate}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/metrics?startDate=${startDate}&endDate=${endDate}`] });
    },
  });

  // Create operator mutation
  const createOperatorMutation = useMutation({
    mutationFn: async (data: typeof newOperator) => {
      return await apiRequest("POST", "/api/operators", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/operators"] });
      // Invalidate all metrics queries regardless of date parameters
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          Array.isArray(query.queryKey) && 
          typeof query.queryKey[0] === 'string' &&
          query.queryKey[0].startsWith('/api/metrics')
      });
      toast({
        title: "Sucesso",
        description: "Operador cadastrado com sucesso!",
      });
      setShowAddOperator(false);
      setNewOperator({ name: "", code: "", operation: "", shift: "" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não autorizado",
          description: "Você foi desconectado. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Não foi possível cadastrar o operador. Verifique os dados.",
        variant: "destructive",
      });
    },
  });

  // Build attendance map
  const attendanceMap: Record<string, Record<string, AttendanceStatus>> = {};
  attendanceRecords.forEach((record) => {
    if (!attendanceMap[record.operatorId]) {
      attendanceMap[record.operatorId] = {};
    }
    attendanceMap[record.operatorId][record.date] = record.status as AttendanceStatus;
  });

  // Build leader map (ID -> name)
  const leaderMap: Record<string, string> = {};
  users.forEach((user) => {
    const displayName =
      user.firstName && user.lastName
        ? `${user.firstName} ${user.lastName}`
        : user.email || user.id;
    leaderMap[user.id] = displayName;
  });

  const handleStatusChange = (operatorId: string, date: string, status: AttendanceStatus) => {
    attendanceMutation.mutate({ operatorId, date, status });
  };

  const handleAddOperator = () => {
    setShowAddOperator(true);
  };

  const handleSaveOperator = () => {
    if (!newOperator.name || !newOperator.code || !newOperator.operation || !newOperator.shift) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }
    createOperatorMutation.mutate(newOperator);
  };

  // Mock chart data (will be calculated from real data in future)
  const weeklyTrendData = [
    { week: "Sem 1", presenca: 95, faltas: 5 },
    { week: "Sem 2", presenca: 93, faltas: 7 },
    { week: "Sem 3", presenca: 96, faltas: 4 },
    { week: "Sem 4", presenca: metrics?.presenceRate || 94, faltas: 100 - (metrics?.presenceRate || 94) },
  ];

  const operationAbsenceData = [
    { operation: "Produção", faltas: 8 },
    { operation: "Logística", faltas: 5 },
    { operation: "Qualidade", faltas: 3 },
    { operation: "Manutenção", faltas: 2 },
  ];

  const statusDistributionData = [
    { name: "Presente", value: 450, color: "hsl(142 76% 36%)" },
    { name: "Home Office", value: 50, color: "hsl(217 91% 60%)" },
    { name: "Faltas", value: metrics?.totalAbsences || 12, color: "hsl(0 84% 52%)" },
    { name: "Atestados", value: 8, color: "hsl(32 95% 56%)" },
    { name: "Férias", value: 15, color: "hsl(142 71% 45%)" },
  ];

  const topLeadersData = [
    { leader: "Ana Silva", rate: 98 },
    { leader: "Carlos Santos", rate: 96 },
    { leader: "Maria Oliveira", rate: 95 },
    { leader: "João Costa", rate: 93 },
    { leader: "Pedro Lima", rate: 91 },
  ];

  if (isLoadingOperators || isLoadingMetrics) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Visão geral do controle de presença - {formatMonthYear(currentMonth)}
          </p>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" data-testid="button-month-picker">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {formatMonthYear(currentMonth)}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <CalendarComponent
              mode="single"
              selected={currentMonth}
              onSelect={(date) => date && setCurrentMonth(date)}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Operadores Ativos"
          value={metrics?.totalOperators || 0}
          icon={Users}
          iconColor="text-primary"
          testId="metric-total-operators"
        />
        <MetricCard
          title="Taxa de Presença"
          value={`${metrics?.presenceRate || 0}%`}
          icon={TrendingUp}
          trend={{ value: 2, isPositive: true }}
          iconColor="text-status-present"
          testId="metric-presence-rate"
        />
        <MetricCard
          title="Total de Faltas"
          value={metrics?.totalAbsences || 0}
          icon={UserX}
          iconColor="text-status-unjustified"
          testId="metric-total-absences"
        />
        <MetricCard
          title="Alertas Ativos"
          value={metrics?.activeAlerts || 0}
          icon={AlertTriangle}
          iconColor="text-status-medical"
          testId="metric-active-alerts"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tendência Semanal</CardTitle>
            <CardDescription>
              Taxa de presença vs faltas por semana
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="presenca"
                  stroke="hsl(142 76% 36%)"
                  strokeWidth={2}
                  name="Presença (%)"
                />
                <Line
                  type="monotone"
                  dataKey="faltas"
                  stroke="hsl(0 84% 52%)"
                  strokeWidth={2}
                  name="Faltas (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Faltas por Operação</CardTitle>
            <CardDescription>
              Distribuição de ausências por área
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={operationAbsenceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="operation" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="faltas" fill="hsl(0 84% 52%)" name="Faltas" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Status</CardTitle>
            <CardDescription>
              Proporção de cada tipo de status no mês
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top 5 Líderes</CardTitle>
            <CardDescription>
              Melhores taxas de presença por equipe
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topLeadersData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="leader" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="rate" fill="hsl(217 91% 52%)" name="Taxa (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Table */}
      {isLoadingAttendance ? (
        <Skeleton className="h-96" />
      ) : (
        <AttendanceTable
          operators={operators}
          attendanceMap={attendanceMap}
          onStatusChange={handleStatusChange}
          onAddOperator={handleAddOperator}
          currentMonth={currentMonth}
          leaderMap={leaderMap}
        />
      )}

      {/* Add Operator Dialog */}
      <Dialog open={showAddOperator} onOpenChange={setShowAddOperator}>
        <DialogContent data-testid="dialog-add-operator">
          <DialogHeader>
            <DialogTitle>Adicionar Operador</DialogTitle>
            <DialogDescription>
              Preencha os dados do novo operador
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                placeholder="Nome completo"
                value={newOperator.name}
                onChange={(e) => setNewOperator({ ...newOperator, name: e.target.value })}
                data-testid="input-operator-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">Código</Label>
              <Input
                id="code"
                placeholder="Código do operador"
                value={newOperator.code}
                onChange={(e) => setNewOperator({ ...newOperator, code: e.target.value })}
                data-testid="input-operator-code"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="operation">Operação</Label>
              <Input
                id="operation"
                placeholder="Ex: Produção"
                value={newOperator.operation}
                onChange={(e) => setNewOperator({ ...newOperator, operation: e.target.value })}
                data-testid="input-operator-operation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shift">Turno</Label>
              <Input
                id="shift"
                placeholder="Ex: Manhã"
                value={newOperator.shift}
                onChange={(e) => setNewOperator({ ...newOperator, shift: e.target.value })}
                data-testid="input-operator-shift"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowAddOperator(false)}
              data-testid="button-cancel-add"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveOperator}
              disabled={createOperatorMutation.isPending}
              data-testid="button-save-operator"
            >
              {createOperatorMutation.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
