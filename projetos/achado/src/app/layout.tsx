import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Navegacao } from "@/components/Navegacao";
import { RecetorAmigos } from "@/components/RecetorAmigos";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"] });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });

export const metadata: Metadata = {
  title: "Achado — o jogo das palavras raras",
  description: "Um jogo de palavras português: responde a categorias e ganha mais pontos com as respostas mais raras. Daily Dive todos os dias.",
  robots: { index: false, follow: false },
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icone.svg` },
};

export const viewport: Viewport = { themeColor: "#f6f3ec", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${fraunces.variable} ${instrument.variable}`}>
      <body className="min-h-dvh">
        <Navegacao />
        <RecetorAmigos />
        <main>{children}</main>
        <footer className="mt-16">
          <div className="calcada opacity-90" />
          <div className="bg-tinta text-papel/80">
            <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-display text-lg text-papel">Achado</span> · um jogo do universo do{" "}
                <a className="underline decoration-azul underline-offset-4" href="https://miguelbotelhobarros-star.github.io/museu-azulejo/v2/">
                  Museu Nacional do Azulejo
                </a>
              </p>
              <p className="flex gap-4">
                <Link href="/categorias/" className="hover:text-papel">Categorias</Link>
                <Link href="/regras/" className="hover:text-papel">Regras</Link>
                <span className="text-papel/50">Protótipo · versão 0.1</span>
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
