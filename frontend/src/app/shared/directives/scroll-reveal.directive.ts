import {
  Directive,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Renderer2,
  inject,
} from '@angular/core';

@Directive({
  selector: '[jhScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly zone = inject(NgZone);

  /** Stagger delay in milliseconds */
  @Input() revealDelay = 0;

  /** Reveal variant: slide-up ('up') or subtle scale ('scale') */
  @Input() revealMode: 'up' | 'scale' = 'up';

  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const host = this.el.nativeElement;
    this.renderer.addClass(
      host,
      this.revealMode === 'scale' ? 'jh-reveal-scale' : 'jh-reveal'
    );
    if (this.revealDelay > 0) {
      host.style.setProperty('--reveal-delay', `${this.revealDelay}ms`);
    }

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      this.renderer.addClass(host, 'is-revealed');
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              requestAnimationFrame(() => {
                this.renderer.addClass(host, 'is-revealed');
              });
              this.observer?.unobserve(host);
            }
          }
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -20px 0px',
        }
      );
      this.observer.observe(host);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
