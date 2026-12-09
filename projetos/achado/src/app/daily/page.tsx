import type { Metadata } from "next";
import { JogoDiario } from "./JogoDiario";

export const metadata: Metadata = { title: "Daily Dive — Achado" };

export default function Pagina() {
  return <JogoDiario />;
}
