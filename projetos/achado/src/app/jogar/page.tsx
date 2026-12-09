import type { Metadata } from "next";
import { ModoLivre } from "./ModoLivre";

export const metadata: Metadata = { title: "Modo livre — Achado" };

export default function Pagina() {
  return <ModoLivre />;
}
