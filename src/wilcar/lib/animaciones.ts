/**
 * Animaciones de scroll (GSAP + ScrollTrigger + Lenis).
 *
 * Se carga aparte y solo sin «reducir movimiento». Todo anima transform y
 * opacity. Las entradas se disparan una vez; nada queda en bucle.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { registrarLenis } from './navegar';

gsap.registerPlugin(ScrollTrigger);

const CAIDA_INICIAL = 2.4; // grados que muestra la lectura antes de alinear

export function iniciar(): () => void {
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
  registrarLenis(lenis);
  lenis.on('scroll', ScrollTrigger.update);
  const tic = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tic);
  gsap.ticker.lagSmoothing(0);

  const limpiezas: (() => void)[] = [];

  const ctx = gsap.context(() => {
    // Títulos: cada línea sube desde detrás de su máscara.
    gsap.utils.toArray<HTMLElement>('[data-mascara]').forEach((el) => {
      gsap.from(el.querySelectorAll('.mascara__in'), {
        yPercent: 110,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    // Grupos: hijos escalonados.
    gsap.utils.toArray<HTMLElement>('[data-revelar]').forEach((grupo) => {
      gsap.from(grupo.children, {
        y: 26,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: grupo, start: 'top 88%', once: true },
      });
    });

    // Parallax sutil en fotos.
    gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
      const v = Number(el.dataset.parallax || 10);
      gsap.fromTo(
        el,
        { yPercent: -v / 2 },
        {
          yPercent: v / 2,
          ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    });

    // Alineación: las ruedas se enderezan con el scroll y la lectura baja a 0.0°.
    const alin = document.querySelector<HTMLElement>('[data-alineacion]');
    if (alin) {
      const lectura = alin.querySelector<HTMLElement>('[data-caida]');
      const ok = alin.querySelector<HTMLElement>('[data-caida-ok]');
      const ruedas = gsap.utils.toArray<SVGGElement>('[data-rueda]', alin);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: alin,
          start: 'top 80%',
          end: 'center 45%',
          scrub: 0.6,
          onUpdate: (st) => {
            const v = CAIDA_INICIAL * (1 - st.progress);
            if (lectura) lectura.textContent = `${v < 0.05 ? '' : '−'}${v.toFixed(1)}°`;
            if (ok) {
              const listo = st.progress > 0.98;
              ok.textContent = listo ? 'En rango' : 'Ajustando';
              alin.classList.toggle('alin--listo', listo);
            }
          },
        },
      });
      ruedas.forEach((r) => {
        const izq = r.dataset.rueda === 'izq';
        tl.fromTo(r, { rotation: izq ? -7 : 7, svgOrigin: r.dataset.origen }, { rotation: 0, ease: 'none' }, 0);
      });
    }
  });

  // Hover magnético discreto en CTA (solo con mouse).
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-iman]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
      const mover = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.18);
        y((e.clientY - r.top - r.height / 2) * 0.28);
      };
      const salir = () => {
        x(0);
        y(0);
      };
      el.addEventListener('pointermove', mover);
      el.addEventListener('pointerleave', salir);
      limpiezas.push(() => {
        el.removeEventListener('pointermove', mover);
        el.removeEventListener('pointerleave', salir);
      });
    });
  }

  // Las fuentes cambian alturas: recalcular posiciones cuando terminen.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    limpiezas.forEach((f) => f());
    ctx.revert();
    gsap.ticker.remove(tic);
    lenis.destroy();
    registrarLenis(null);
  };
}
