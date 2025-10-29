import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BarChart3, FileCheck, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-xl font-semibold">Portal RH</h1>
              <p className="text-xs text-muted-foreground">Controle de Presença</p>
            </div>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Entrar</a>
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold tracking-tight">
              Gestão Inteligente de Presença
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Sistema completo de controle de presenças, faltas e ausências para sua empresa.
              Monitore, analise e gerencie sua equipe com eficiência.
            </p>
            <div className="pt-4">
              <Button size="lg" asChild data-testid="button-login-hero">
                <a href="/api/login">
                  <Shield className="mr-2 h-5 w-5" />
                  Acessar Sistema
                </a>
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 pt-8">
            <Card>
              <CardHeader>
                <BarChart3 className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Dashboard Analítico</CardTitle>
                <CardDescription>
                  Visualize métricas em tempo real, gráficos de tendência e indicadores de performance da equipe
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <FileCheck className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Registro de Presença</CardTitle>
                <CardDescription>
                  Marque presenças, home office, atestados e diversos tipos de ausências de forma intuitiva
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Gestão de Equipes</CardTitle>
                <CardDescription>
                  Cadastre operadores, organize por líderes e operações, e exporte relatórios completos
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="pt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Sistema seguro com autenticação e controle de acesso por perfil
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
