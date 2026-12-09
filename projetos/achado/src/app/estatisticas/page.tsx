import type { Metadata } from "next";
import { Estatisticas } from "./Estatisticas";

export const metadata: Metadata = { title: "Estatísticas — Achado" };

export default function Pagina() {
  return <Estatisticas />;
}
