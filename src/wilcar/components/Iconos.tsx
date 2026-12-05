// Íconos de marca (Lucide ya no trae logos de marcas). Mismo trazo y tamaño que Lucide.
type P = { size?: number; className?: string };

export const IconoWhatsApp = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.6z" />
    <path d="M9 8.6c.2-.5.5-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c-.1.2-.1.4 0 .6.6 1 1.4 1.8 2.4 2.3.2.1.4.1.6 0l.6-.6c.2-.2.4-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .4-.2.7-.6.9-.7.3-1.5.4-2.3.1-2.4-.8-4.3-2.7-5.1-5.1-.3-.8-.2-1.6.2-2.3z" />
  </svg>
);

export const IconoInstagram = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);

export const IconoFacebook = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M14 8h2.5V4.5H14A3.5 3.5 0 0 0 10.5 8v2.5H8V14h2.5v6.5H14V14h2.5l.5-3.5h-3V8.5c0-.3.2-.5.5-.5z" />
  </svg>
);

export const IconoWaze = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5.5 17.5C3.6 16.7 2.6 15 3 13.5c.6-.2 1-.7 1-1.5 0-4.4 3.8-8 8.5-8S21 7.6 21 12s-3.8 6.5-8.5 6.5c-.9 0-2-.1-3-.4" />
    <circle cx="7.5" cy="19" r="1.5" />
    <circle cx="15.5" cy="19" r="1.5" />
    <path d="M10 10h.01M15 10h.01M10 13.5c1.2 1 3.2 1 4.5 0" />
  </svg>
);
