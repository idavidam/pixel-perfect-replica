import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { FACULTADES, ROLE_LABEL, SEDE } from "@/lib/demo-session";
import type { AppRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROLES: AppRole[] = ["estudiante", "organizador", "administrador"];

export function DemoLogin({ redirect }: { redirect: string | undefined }) {
  const { signInDemo } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<AppRole | null>(null); // rol elegido
  const [facultad, setFacultad] = useState("");
  const [nombre, setNombre] = useState("");

  const enter = (e: React.FormEvent) => {
    e.preventDefault(); // evita que la página se recargue al enviar
    if (!role) {
      toast.error("Elige un rol");
      return;
    }
    if (role === "estudiante" && !facultad) {
      toast.error("Elige tu facultad");
      return;
    }
    signInDemo({ role, nombre: nombre.trim() || ROLE_LABEL[role], facultad: role === "estudiante" ? facultad : "" });
    toast.success(`Entraste como ${ROLE_LABEL[role]}`);
    navigate({ to: role === "estudiante" ? "/" : (redirect ?? "/") }); // el estudiante siempre va al inicio
  
  };

  return (
    <form onSubmit={enter} className="space-y-4 rounded-2xl bg-card p-6 shadow-card">
      <h1 className="font-display text-2xl font-extrabold text-primary">Iniciar sesión</h1>
      <p className="text-sm text-muted-foreground">Elige tu rol · Sede {SEDE}</p>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Rol">
        {ROLES.map((r) => (
          <Button key={r} type="button" size="sm" variant={role === r ? "default" : "outline"} onClick={() => setRole(r)}>
            {ROLE_LABEL[r]}
          </Button>
        ))}
      </div>
      {role === "estudiante" && ( // este bloque solo existe si el rol es estudiante
        <div className="space-y-1.5">
          <Label htmlFor="facultad">Facultad</Label>
          <select
            id="facultad"
            value={facultad}
            onChange={(e) => setFacultad(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Elige tu facultad…</option>
            {FACULTADES.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="demo-nombre">Nombre (opcional)</Label>
        <Input id="demo-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </div>
      <Button type="submit" className="w-full">Entrar</Button>
    </form>
  );
}