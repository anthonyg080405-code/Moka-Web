import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';

@Component({
  selector: 'app-back-to-top',
  template: `
    @if (visible()) {
      <button
        id="backToTop"
        type="button"
        class="btn btn-moka shadow-lg rounded-circle"
        aria-label="Volver arriba"
        (click)="scrollTop()"
      >
        <i class="bi bi-arrow-up"></i>
      </button>
    }
  `
})
export class BackToTop implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly visible = signal(false);

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    const onScroll = () => this.visible.set(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
  }

  scrollTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
