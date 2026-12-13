import type { ReactNode } from "react";

function Icone({ className = "size-5", children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

type P = { className?: string };

export const IconeSino = (p: P) => (
  <Icone {...p}>
    <path d="M6 9a6 6 0 1 1 12 0c0 7 2 7 2 7H4s2 0 2-7" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </Icone>
);

export const IconeBusca = (p: P) => (
  <Icone {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icone>
);

export const IconePainel = (p: P) => (
  <Icone {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
  </Icone>
);

export const IconeLista = (p: P) => (
  <Icone {...p}>
    <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
  </Icone>
);

export const IconeChamado = (p: P) => (
  <Icone {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12 2.5 2.5 4.5-5" />
  </Icone>
);

export const IconeUsuarioMais = (p: P) => (
  <Icone {...p}>
    <circle cx="9" cy="8" r="4" />
    <path d="M2.5 20.5a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6" />
  </Icone>
);

export const IconeEstetoscopio = (p: P) => (
  <Icone {...p}>
    <path d="M5 3H4v6a5 5 0 0 0 10 0V3h-1" />
    <path d="M9 14v1a5 5 0 0 0 10 0v-2" />
    <circle cx="19" cy="11" r="2" />
  </Icone>
);

export const IconeMais = (p: P) => (
  <Icone {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icone>
);

export const IconeRelogio = (p: P) => (
  <Icone {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icone>
);

export const IconeSair = (p: P) => (
  <Icone {...p}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" />
  </Icone>
);

export const IconeMenu = (p: P) => (
  <Icone {...p}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </Icone>
);

export const IconeX = (p: P) => (
  <Icone {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icone>
);

export const IconeSom = (p: P) => (
  <Icone {...p}>
    <path d="M3 10v4a1 1 0 0 0 1 1h3l5 4V5L7 9H4a1 1 0 0 0-1 1z" />
    <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
  </Icone>
);

export const IconeSomMudo = (p: P) => (
  <Icone {...p}>
    <path d="M3 10v4a1 1 0 0 0 1 1h3l5 4V5L7 9H4a1 1 0 0 0-1 1z" />
    <path d="m16 9 5 6M21 9l-5 6" />
  </Icone>
);

export const IconeArrastar = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <circle cx="9" cy="6" r="1.5" />
    <circle cx="15" cy="6" r="1.5" />
    <circle cx="9" cy="12" r="1.5" />
    <circle cx="15" cy="12" r="1.5" />
    <circle cx="9" cy="18" r="1.5" />
    <circle cx="15" cy="18" r="1.5" />
  </svg>
);

export const IconeSeta = (p: P) => (
  <Icone {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icone>
);
