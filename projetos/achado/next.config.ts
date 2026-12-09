import type { NextConfig } from "next";

// O jogo é exportado como site estático (funciona em qualquer alojamento, incl. GitHub Pages).
// BASE_PATH define a subpasta onde fica publicado.
const basePath = process.env.BASE_PATH ?? "/museu-azulejo/jogos/achado";

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default config;
