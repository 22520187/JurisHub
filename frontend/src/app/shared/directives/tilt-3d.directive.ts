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
  selector: '[jhTilt3d]',
  standalone: true,
})
export class Tilt3dDirective implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);
  private readonly renderer = inject(Renderer2);

  /** Maximum rotation angle in degrees */
  @Input() tiltMaxAngle = 7;

  /** Subtle hover lift in pixels */
  @Input() tiltLift = 4;

  /** Perspective depth in px */
  @Input() tiltPerspective = 1100;

  private rafId: number | null = null;
  private unlistenEnter?: () => void;
  private unlistenMove?: () => void;
  private unlistenLeave?: () => void;

  ngOnInit(): void {
    const host = this.el.nativeElement;
    this.renderer.addClass(host, 'jh-tilt-card');

    // Respect reduced-motion preference or touch-only devices
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        window.matchMedia('(hover: none)').matches)
    ) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.unlistenEnter = this.renderer.listen(host, 'mouseenter', () => {
        host.style.transition = 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.25s ease';
        host.style.setProperty('--glare-opacity', '1');
      });

      this.unlistenMove = this.renderer.listen(host, 'mousemove', (event: MouseEvent) => {
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
        }
        this.rafId = requestAnimationFrame(() => {
          const rect = host.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const normX = (x / rect.width) * 2 - 1; // -1 to 1
          const normY = (y / rect.height) * 2 - 1; // -1 to 1

          const rotateY = normX * this.tiltMaxAngle;
          const rotateX = -normY * this.tiltMaxAngle;

          host.style.transform = `perspective(${this.tiltPerspective}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -${this.tiltLift}px, 0)`;
          host.style.setProperty('--glare-x', `${x.toFixed(0)}px`);
          host.style.setProperty('--glare-y', `${y.toFixed(0)}px`);
        });
      });

      this.unlistenLeave = this.renderer.listen(host, 'mouseleave', () => {
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
        host.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, border-color 0.25s ease';
        host.style.transform = `perspective(${this.tiltPerspective}px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)`;
        host.style.setProperty('--glare-opacity', '0');
      });
    });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.unlistenEnter?.();
    this.unlistenMove?.();
    this.unlistenLeave?.();
  }
}
