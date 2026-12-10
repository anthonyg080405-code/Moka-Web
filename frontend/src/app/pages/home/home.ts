import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Category } from '../../models';
import { CategoryService } from '../../services/category.service';
import { toCategoryAnchor } from '../../utils/anchor.util';
import { BackToTop } from '../../layout/back-to-top/back-to-top';
import { WhatsappFloat } from '../../layout/whatsapp-float/whatsapp-float';

interface HeroSlide {
  image: string;
  alt: string;
  title: string;
  subtitle: string;
}

const WELCOME_SEEN_KEY = 'moka_welcome_seen';

@Component({
  selector: 'app-home',
  imports: [RouterLink, BackToTop, WhatsappFloat],
  templateUrl: './home.html'
})
export class Home implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);

  readonly slides: readonly HeroSlide[] = [
    {
      image: '/images/Coffe.png',
      alt: 'Moka Café',
      title: 'Tu día comienza aquí',
      subtitle: 'La vida fluye mejor con un MOKA bien cargado.'
    },
    {
      image: '/images/Jugos.webp',
      alt: 'Jugo Fresco',
      title: 'Frescura Natural',
      subtitle: 'Frutas seleccionadas para el jugo perfecto.'
    },
    {
      image: '/images/sandwich.jpg',
      alt: 'Ambiente Moka',
      title: 'Momentos en Familia',
      subtitle: 'El rincón favorito de La Esperanza.'
    }
  ];

  readonly activeSlide = signal(0);
  readonly categories = signal<Category[]>([]);
  readonly showWelcomeModal = signal(false);
  readonly couponClaimed = signal(false);

  ngOnInit(): void {
    this.categoryService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => this.categories.set(data),
        error: () => this.categories.set([])
      });

    if (typeof window !== 'undefined') {
      const interval = window.setInterval(() => this.nextSlide(), 5500);
      this.destroyRef.onDestroy(() => window.clearInterval(interval));

      if (typeof sessionStorage !== 'undefined' && !sessionStorage.getItem(WELCOME_SEEN_KEY)) {
        const timeout = window.setTimeout(() => {
          this.showWelcomeModal.set(true);
          sessionStorage.setItem(WELCOME_SEEN_KEY, '1');
        }, 900);
        this.destroyRef.onDestroy(() => window.clearTimeout(timeout));
      }
    }
  }

  prevSlide(): void {
    this.activeSlide.update(i => (i === 0 ? this.slides.length - 1 : i - 1));
  }

  nextSlide(): void {
    this.activeSlide.update(i => (i + 1) % this.slides.length);
  }

  goToSlide(index: number): void {
    this.activeSlide.set(index);
  }

  getAnchor(title: string): string {
    return toCategoryAnchor(title);
  }

  claimCoupon(): void {
    this.couponClaimed.set(true);
  }

  closeWelcomeModal(): void {
    this.showWelcomeModal.set(false);
  }
}
