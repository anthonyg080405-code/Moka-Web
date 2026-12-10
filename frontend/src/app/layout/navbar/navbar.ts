import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { Category } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { CategoryService } from '../../services/category.service';
import { toCategoryAnchor } from '../../utils/anchor.util';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html'
})
export class Navbar implements OnInit {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly categoryService = inject(CategoryService);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = signal<Category[]>([]);
  readonly isHomeRoute = signal(true);
  readonly isScrolled = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly dropdownOpen = signal(false);

  readonly isSolidNav = computed(() => !this.isHomeRoute() || this.isScrolled());

  ngOnInit(): void {
    this.updateRouteState(this.router.url);

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(event => {
        this.updateRouteState(event.urlAfterRedirects);
        this.closeMenus();
      });

    if (typeof window !== 'undefined') {
      const onScroll = () => this.isScrolled.set(window.scrollY > 80);
      window.addEventListener('scroll', onScroll, { passive: true });
      this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
      onScroll();
    }

    this.categoryService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => this.categories.set(data),
        error: () => this.categories.set([])
      });
  }

  getAnchor(title: string): string {
    return toCategoryAnchor(title);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  toggleDropdown(): void {
    this.dropdownOpen.update(v => !v);
  }

  closeMenus(): void {
    this.mobileMenuOpen.set(false);
    this.dropdownOpen.set(false);
  }

  logout(): void {
    this.closeMenus();
    this.auth.logout(true);
  }

  private updateRouteState(url: string): void {
    const cleanUrl = url.split('?')[0].split('#')[0];
    this.isHomeRoute.set(cleanUrl === '/' || cleanUrl === '');
  }
}
