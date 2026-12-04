/** True for a section's own page and for every page beneath it. */
export const isInSection = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`);
