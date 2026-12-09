import type { Metadata } from "next";
import { Arquivo } from "./Arquivo";

export const metadata: Metadata = { title: "Arquivo do Daily Dive — Achado" };

export default function Pagina() {
  return <Arquivo />;
}
