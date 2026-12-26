export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches;
export const small = innerWidth < 700;
export const lite = touch || small || (navigator.hardwareConcurrency || 8) <= 4;
