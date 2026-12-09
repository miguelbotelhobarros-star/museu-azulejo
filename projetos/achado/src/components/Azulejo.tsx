// Azulejo de raridade: quanto mais rara a resposta, mais rico o padrão.
import type { Nivel } from "@/data/tipos";

const AZUL = "#137cc0";
const OCRE = "#d6981c";

export function Azulejo({ nivel, tamanho = 40, className = "" }: { nivel: Nivel | 0; tamanho?: number; className?: string }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="3" fill={nivel === 0 ? "#e9e4d8" : "#fffdf8"} stroke={nivel === 0 ? "#cfc8b8" : AZUL} strokeWidth="1.5" />
      {nivel === 1 && <circle cx="20" cy="20" r="3.2" fill={AZUL} />}
      {nivel === 2 && (
        <g fill={AZUL}>
          <path d="M1.5 1.5h9a9 9 0 0 1-9 9z" />
          <path d="M38.5 1.5v9a9 9 0 0 1-9-9z" />
          <path d="M1.5 38.5v-9a9 9 0 0 1 9 9z" />
          <path d="M38.5 38.5h-9a9 9 0 0 1 9-9z" />
          <circle cx="20" cy="20" r="4" />
        </g>
      )}
      {nivel === 3 && (
        <g fill={AZUL}>
          <path d="M20 6c4 5 4 9 0 14-4-5-4-9 0-14zM20 34c4-5 4-9 0-14-4 5-4 9 0 14zM6 20c5-4 9-4 14 0-5 4-9 4-14 0zM34 20c-5-4-9-4-14 0 5 4 9 4 14 0z" />
          <path d="M1.5 1.5h6a6 6 0 0 1-6 6zM38.5 1.5v6a6 6 0 0 1-6-6zM1.5 38.5v-6a6 6 0 0 1 6 6zM38.5 38.5h-6a6 6 0 0 1 6-6z" />
        </g>
      )}
      {nivel === 4 && (
        <g>
          <rect x="3.5" y="3.5" width="33" height="33" rx="1.5" fill={AZUL} />
          <path d="M20 7l3.6 7.4L31 11l-3.4 7.4L35 20l-7.4 1.6L31 29l-7.4-3.4L20 33l-3.6-7.4L9 29l3.4-7.4L5 20l7.4-1.6L9 11l7.4 3.4z" fill="#fffdf8" />
          <circle cx="20" cy="20" r="4" fill={OCRE} />
        </g>
      )}
      {nivel === 5 && (
        <g>
          <rect x="2.5" y="2.5" width="35" height="35" rx="2" fill={AZUL} />
          <path d="M2.5 2.5h10a10 10 0 0 1-10 10zM37.5 2.5v10a10 10 0 0 1-10-10zM2.5 37.5v-10a10 10 0 0 1 10 10zM37.5 37.5h-10a10 10 0 0 1 10-10z" fill={OCRE} />
          <path d="M20 5l3.9 8 8.7-3.6-3.6 8.7 8 3.9-8 3.9 3.6 8.7-8.7-3.6-3.9 8-3.9-8-8.7 3.6 3.6-8.7-8-3.9 8-3.9-3.6-8.7 8.7 3.6z" fill="#fffdf8" />
          <path d="M20 12l2.4 5.6L28 20l-5.6 2.4L20 28l-2.4-5.6L12 20l5.6-2.4z" fill={OCRE} />
          <circle cx="20" cy="20" r="2.4" fill={AZUL} />
        </g>
      )}
    </svg>
  );
}
