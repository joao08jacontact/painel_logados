import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Separator } from "@/components/ui/separator";
import { insertOperatorSchema } from "@shared/schema";

// Form schema for multiple operators
const bulkOperatorsSchema = z.object({
  operators: z.array(
    insertOperatorSchema.extend({
      name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
      code: z.string().min(1, "Código é obrigatório"),
      operation: z.string().min(1, "Operação é obrigatória"),
      shift: z.string().min(1, "Turno é obrigatório"),
    })
  ).min(1, "Adicione pelo menos um operador"),
});

type BulkOperatorsFormData = z.infer<typeof bulkOperatorsSchema>;

export default function Cadastro() {
  const { toast } = useToast();

  const form = useForm<BulkOperatorsFormData>({
    resolver: zodResolver(bulkOperatorsSchema),
    defaultValues: {
      operators: [
        {
          name: "",
          code: "",
          operation: "",
          shift: "",
          leaderId: undefined,
        },
      ],
    },
  });

  // Create bulk operators mutation
  const bulkCreateMutation = useMutation({
    mutationFn: async (data: BulkOperatorsFormData) => {
      return await apiRequest("POST", "/api/operators/bulk", data.operators);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/operators"] });
      // Invalidate all metrics queries regardless of date parameters
      queryClient.invalidateQueries({ 
        predicate: (query) => 
          Array.isArray(query.queryKey) && 
          typeof query.queryKey[0] === 'string' &&
          query.queryKey[0].startsWith('/api/metrics')
      });
      toast({
        title: "Sucesso!",
        description: `${data.length} operador(es) cadastrado(s) com sucesso!`,
      });
      // Reset form
      form.reset({
        operators: [
          {
            name: "",
            code: "",
            operation: "",
            shift: "",
            leaderId: undefined,
          },
        ],
      });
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
        description: "Não foi possível cadastrar os operadores. Verifique os dados e tente novamente.",
        variant: "destructive",
      });
    },
  });

  const operators = form.watch("operators");

  const addOperatorRow = () => {
    const current = form.getValues("operators");
    form.setValue("operators", [
      ...current,
      {
        name: "",
        code: "",
        operation: "",
        shift: "",
        leaderId: undefined,
      },
    ]);
  };

  const removeOperatorRow = (index: number) => {
    const current = form.getValues("operators");
    if (current.length > 1) {
      form.setValue(
        "operators",
        current.filter((_, i) => i !== index)
      );
    }
  };

  const onSubmit = (data: BulkOperatorsFormData) => {
    bulkCreateMutation.mutate(data);
  };

  const completedCount = operators.filter(
    (op) => op.name && op.code && op.operation && op.shift
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Cadastro de Operadores</h2>
        <p className="text-muted-foreground">
          Adicione múltiplos operadores ao sistema de uma vez
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader>
              <CardTitle>Cadastro em Massa</CardTitle>
              <CardDescription>
                Preencha os dados dos operadores. Você pode adicionar quantos operadores desejar.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {operators.map((_, index) => (
                <div key={index} className="space-y-4">
                  {index > 0 && <Separator />}
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Operador #{index + 1}</h3>
                    {operators.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOperatorRow(index)}
                        data-testid={`button-remove-operator-${index}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-primary/20">
                    <FormField
                      control={form.control}
                      name={`operators.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome Completo</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Nome do operador"
                              {...field}
                              data-testid={`input-name-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`operators.${index}.code`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Código</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Código único"
                              {...field}
                              data-testid={`input-code-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`operators.${index}.operation`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Operação</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid={`select-operation-${index}`}>
                                <SelectValue placeholder="Selecione a operação" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Produção">Produção</SelectItem>
                              <SelectItem value="Logística">Logística</SelectItem>
                              <SelectItem value="Qualidade">Qualidade</SelectItem>
                              <SelectItem value="Manutenção">Manutenção</SelectItem>
                              <SelectItem value="Administração">Administração</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`operators.${index}.shift`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Turno</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid={`select-shift-${index}`}>
                                <SelectValue placeholder="Selecione o turno" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Manhã">Manhã</SelectItem>
                              <SelectItem value="Tarde">Tarde</SelectItem>
                              <SelectItem value="Noite">Noite</SelectItem>
                              <SelectItem value="Administrativo">Administrativo</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={addOperatorRow}
                  data-testid="button-add-another"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Outro Operador
                </Button>

                <Button
                  type="submit"
                  disabled={completedCount === 0 || bulkCreateMutation.isPending}
                  data-testid="button-save-all"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {bulkCreateMutation.isPending
                    ? "Salvando..."
                    : `Salvar Todos (${completedCount})`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>

      <Card>
        <CardHeader>
          <CardTitle>Dicas de Cadastro</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• O código do operador deve ser único no sistema</p>
          <p>• Todos os campos são obrigatórios para o cadastro</p>
          <p>• Você pode adicionar quantos operadores desejar antes de salvar</p>
          <p>• Após salvar, os operadores estarão disponíveis imediatamente no Dashboard</p>
        </CardContent>
      </Card>
    </div>
  );
}
