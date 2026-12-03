/** Tokens de mouvement (miroir de src/styles/tokens.css) pour GSAP. */
export const ease = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
} as const;
export const dur = { micro: 0.2, ui: 0.6, reveal: 1, revealLong: 1.2 } as const;
export const stagger = 0.07;
