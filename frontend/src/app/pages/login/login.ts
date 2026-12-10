import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { extractHttpErrorMessage } from '../../utils/http-error.util';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container page-offset d-flex align-items-center justify-content-center" style="min-height: 82vh;">
      <div class="row justify-content-center w-100">
        <div class="col-md-6 col-lg-5">
          <div class="card login-card p-4 p-md-5 bg-white">
            <div class="text-center mb-4">
              <img src="/images/Logo.jpeg" width="80" class="rounded-circle mb-2 shadow-sm" alt="Logo Moka" />
              <h3 class="fw-bold mt-2 text-brown">Bienvenido a MOKA</h3>
              <p class="text-muted">Ingresa con tu cuenta para continuar</p>
            </div>

            @if (sessionExpiredNotice()) {
              <div class="alert alert-warning rounded-4 text-center small">
                <i class="bi bi-clock-history me-1"></i> Tu sesión expiró. Inicia sesión nuevamente.
              </div>
            }

            @if (errorMessage()) {
              <div class="alert alert-danger text-center rounded-4" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage() }}
              </div>
            }

            <form [formGroup]="loginForm" (ngSubmit)="submit()" novalidate>
              <div class="mb-3">
                <label for="loginUsername" class="form-label fw-bold text-brown">Usuario</label>
                <input
                  id="loginUsername"
                  type="text"
                  formControlName="username"
                  class="form-control form-control-lg rounded-pill"
                  placeholder="Tu nombre de usuario"
                />
                @if (loginForm.controls.username.touched && loginForm.controls.username.errors?.['required']) {
                  <small class="text-danger ps-2">El usuario es obligatorio.</small>
                }
              </div>

              <div class="mb-4">
                <label for="loginPassword" class="form-label fw-bold text-brown">Contraseña</label>
                <div class="input-group">
                  <input
                    id="loginPassword"
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="password"
                    class="form-control form-control-lg rounded-start-pill"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    class="btn btn-outline-secondary rounded-end-pill px-3"
                    (click)="showPassword.update(v => !v)"
                  >
                    <i class="bi" [class.bi-eye]="!showPassword()" [class.bi-eye-slash]="showPassword()"></i>
                  </button>
                </div>
                @if (loginForm.controls.password.touched && loginForm.controls.password.errors?.['required']) {
                  <small class="text-danger ps-2">La contraseña es obligatoria.</small>
                }
              </div>

              <button type="submit" class="btn btn-moka w-100 btn-lg rounded-pill fw-bold" [disabled]="loading()">
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-2"></span> Validando...
                } @else {
                  Ingresar <i class="bi bi-box-arrow-in-right ms-2"></i>
                }
              </button>
            </form>

            <div class="text-center mt-4">
              <p class="text-muted mb-1">
                ¿No tienes cuenta?
                <a routerLink="/register" class="fw-bold text-decoration-none text-brown">Regístrate aquí</a>
              </p>
              <a routerLink="/" class="text-muted small text-decoration-none mt-2 d-inline-block">
                <i class="bi bi-arrow-left me-1"></i> Volver al Inicio
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class Login implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly sessionExpiredNotice = signal(false);
  readonly showPassword = signal(false);

  readonly loginForm = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.sessionExpiredNotice.set(this.route.snapshot.queryParamMap.get('sessionExpired') === '1');
  }

  submit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService
      .login(this.loginForm.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: res => {
          this.loading.set(false);
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate([res.role === 'ADMIN' ? '/admin' : '/carta']);
          }
        },
        error: err => {
          this.loading.set(false);
          this.errorMessage.set(extractHttpErrorMessage(err, 'Usuario o contraseña incorrectos.'));
        }
      });
  }
}
