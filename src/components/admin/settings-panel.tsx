import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { friendlyError, settingsQuery } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function SettingsPanel() {
  const qc = useQueryClient();
  const { data: settings, isLoading } = useQuery(settingsQuery);
  const [dominio, setDominio] = useState("");
  const [restringir, setRestringir] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (settings) {
      setDominio(settings.dominio_correo);
      setRestringir(settings.restringir_dominio);
    }
  }, [settings]);

  const save = async () => {
    const d = dominio.trim().replace(/^@/, "").toLowerCase();
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) {
      return void toast.error("Escribe un dominio válido, por ejemplo utp.ac.pa");
    }
    setBusy(true);
    const { data, error } = await supabase
      .from("app_settings")
      .update({ dominio_correo: d, restringir_dominio: restringir, updated_at: new Date().toISOString() })
      .eq("id", 1)
      .select("id");
    setBusy(false);
    if (error) return void toast.error(friendlyError(error));
    if (!data?.length) return void toast.error("No tienes permiso para cambiar la configuración.");
    setDominio(d);
    await qc.invalidateQueries({ queryKey: ["settings"] });
    toast.success("Configuración guardada");
  };

  if (isLoading) return <p className="py-10 text-center text-sm text-muted-foreground">Cargando…</p>;

  return (
    <form
      className="max-w-xl space-y-5 rounded-2xl bg-card p-6 shadow-card"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div>
        <h2 className="font-display text-lg font-extrabold">Dominio de correo</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Controla quién puede crear una cuenta. El cambio aplica a registros nuevos; las cuentas que ya
          existen no se ven afectadas.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-lg border p-3">
        <div>
          <Label htmlFor="restringir">Solo correos institucionales</Label>
          <p className="text-xs text-muted-foreground">
            {restringir
              ? "Solo se pueden registrar correos del dominio indicado."
              : "Cualquier correo podrá crear una cuenta."}
          </p>
        </div>
        <Switch id="restringir" checked={restringir} onCheckedChange={setRestringir} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="dominio">Dominio permitido</Label>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">@</span>
          <Input
            id="dominio"
            value={dominio}
            onChange={(e) => setDominio(e.target.value)}
            placeholder="utp.ac.pa"
            disabled={!restringir}
          />
        </div>
      </div>

      <Button type="submit" disabled={busy}>
        {busy ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
