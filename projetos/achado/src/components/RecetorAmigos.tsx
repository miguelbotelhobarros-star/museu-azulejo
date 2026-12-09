"use client";
// Quando alguém abre uma ligação partilhada (?amigo=…), guarda o resultado do amigo
// na classificação local de amigos e mostra um aviso.
import { useEffect, useState } from "react";
import { descodificarAmigo, grelhaDeCodigo } from "@/lib/partilha";
import { guardarAmigo, perfil } from "@/lib/armazenamento";
import { numeroDoDia } from "@/lib/diario";

export function RecetorAmigos() {
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(() => {
    const url = new URL(window.location.href);
    const codigo = url.searchParams.get("amigo");
    if (!codigo) return;
    const a = descodificarAmigo(codigo);
    url.searchParams.delete("amigo");
    window.history.replaceState(null, "", url.toString());
    if (!a) return;
    const eu = perfil();
    if (a.n && a.n === eu.nome) return;
    guardarAmigo({ nome: a.n, data: a.d, pontos: a.p, grelha: grelhaDeCodigo(a.g), recebidoEm: new Date().toISOString() });
    setAviso(`${a.n} fez ${a.p} pontos no Daily Dive n.º ${numeroDoDia(a.d)}. Já está na tua classificação de amigos.`);
    const t = setTimeout(() => setAviso(null), 7000);
    return () => clearTimeout(t);
  }, []);
  if (!aviso) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-4 z-50 mx-auto max-w-md animate-subir rounded-2xl bg-tinta px-4 py-3 text-sm text-papel shadow-xl">
      {aviso}
    </div>
  );
}
