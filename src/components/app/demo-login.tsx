import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { FACULTADES, ROLE_LABEL, SEDE } from "@/lib/demo-session";
import type { AppRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Solo existen estos dos roles en el acceso
const ROLES: AppRole[] = ["estudiante", "administrador"];

// false = el administrador entra con correo y contraseña reales (puede guardar en la base de datos).
// true  = el administrador entra SIN contraseña, solo para ver las páginas (NO puede guardar).
const ADMIN_SIN_CONTRASENA = false as boolean;

export function DemoLogin() {
  const { signInDemo, signOutDemo } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<AppRole | null>(null);
  const [facultad, setFacultad] = useState("");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const adminReal = role === "administrador" && !ADMIN_SIN_CONTRASENA;

  const enter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      toast.error("Elige un rol");
      return;
    }

    if (adminReal) {
      // El administrador entra con una cuenta REAL de Supabase (así puede guardar en la base de datos)
      if (!email.trim() || !password) {
        toast.error("Escribe tu correo y tu contraseña");
        return;
      }
      setBusy(true);
      signOutDemo(); // si había una sesión demo, se borra para que no tape la real
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (error) {
        toast.error(
          error.message === "Invalid login credentials"
            ? "Correo o contraseña incorrectos"
            : error.message,
        );
        return;
      }
      toast.success("Entraste como Administrador");
      navigate({ to: "/", replace: true });
      return;
    }

    // Estudiante (o administrador de prueba): acceso de demostración
    if (role === "estudiante" && !facultad) {
      toast.error("Elige tu facultad");
      return;
    }
    await supabase.auth.signOut(); // por si había una sesión real abierta
    signInDemo({
      role,
      nombre: nombre.trim() || ROLE_LABEL[role],
      facultad: role === "estudiante" ? facultad : "",
    });
    toast.success(`Entraste como ${ROLE_LABEL[role]}`);
    navigate({ to: "/", replace: true });
  };

  return (
    <form onSubmit={enter} className="space-y-4 rounded-2xl bg-card p-6 shadow-card">
      <h1 className="font-display text-2xl font-extrabold text-primary">Iniciar sesión</h1>
      <p className="text-sm text-muted-foreground">Elige tu rol · Sede {SEDE}</p>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Rol">
        {ROLES.map((r) => (
          <Button
            key={r}
            type="button"
            size="sm"
            variant={role === r ? "default" : "outline"}
            onClick={() => setRole(r)}
          >
            {ROLE_LABEL[r]}
          </Button>
        ))}
      </div>

      {role === "estudiante" && (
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
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      )}

      {role && !adminReal && (
        <div className="space-y-1.5">
          <Label htmlFor="demo-nombre">Nombre (opcional)</Label>
          <Input id="demo-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
      )}

      {adminReal && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">Correo institucional</Label>
            <Input
              id="admin-email"
              type="email"
              placeholder="nombre@utp.ac.pa"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Contraseña</Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
        </>
      )}

      <Button type="submit" className="w-full" disabled={busy}>
        Entrar
      </Button>
    </form>
  );
}
