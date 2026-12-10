import { Component, DestroyRef, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth.service';
import { extractHttpErrorMessage } from '../../utils/http-error.util';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordsMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container page-offset d-flex align-items-center justify-content-center" style="min-height: 82vh;">
      <div class="row justify-content-center w-100">
        <div class="col-md-6 col-lg-5">
          <div class="card login-card p-4 p-md-5 bg-white">
            <div class="text-center mb-4">
              <i class="bi bi-person-plus text-brown" style="font-size: 3rem;"></i>
              <h3 class="fw-bold mt-2 text-brown">Crea tu Cuenta</h3>
              <p class="text-muted">Únete a la familia MOKA</p>
            </div>

            @if (errorMessage()) {
              <div class="alert alert-danger text-center rounded-4" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage() }}
              </div>
            }

            <form [formGroup]="registerForm" (ngSubmit)="submit()" novalidate>
              <div class="mb-3">
                <label for="regUsername" class="form-label fw-bold text-brown">Nombre de Usuario</label>
                <input
                  id="regUsername"
                  type="text"
                  formControlName="username"
                  class="form-control form-control-lg rounded-pill"
                  placeholder="Ej. carlos.perez"
                />
                @if (registerForm.controls.username.touched && registerForm.controls.username.errors) {
                  <small class="text-danger ps-2">
                    Entre 4 y 30 caracteres (solo letras, números, puntos o guiones).
                  </small>
                }
              </div>

              <div class="mb-3">
                <label for="regPassword" class="form-label fw-bold text-brown">Contraseña</label>
                <input
                  id="regPassword"
                  type="password"
                  formControlName="password"
                  class="form-control form-control-lg rounded-pill"
                  placeholder="Mínimo 6 caracteres"
                />
                @if (registerForm.controls.password.touched && registerForm.controls.password.errors) {
                  <small class="text-danger ps-2">La contraseña debe tener entre 6 y 60 caracteres.</small>
                }
              </div>

              <div class="mb-4">
                <label for="regConfirm" class="form-label fw-bold text-brown">Confirmar Contraseña</label>
                <input
                  id="regConfirm"
                  type="password"
                  formControlName="confirmPassword"
                  class="form-control form-control-lg rounded-pill"
                  placeholder="Repite tu contraseña"
                />
                @if (registerForm.controls.confirmPassword.touched && registerForm.errors?.['passwordsMismatch']) {
                  <small class="text-danger ps-2">Las contraseñas no coinciden.</small>
                }
              </div>

              <button type="submit" class="btn btn-warning w-100 btn-lg rounded-pill fw-bold text-dark" [disabled]="loading()">
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-2"></span> Registrando...
                } @else {
                  Registrarme <i class="bi bi-person-check-fill ms-2"></i>
                }
              </button>
            </form>

            <div class="text-center mt-4">
              <p class="text-muted mb-0">
                ¿Ya tienes cuenta?
                <a routerLink="/login" class="fw-bold text-decoration-none text-brown">Inicia Sesión</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly registerForm = this.fb.nonNullable.group(
    {
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(4),
          Validators.maxLength(30),
          Validators.pattern(/^[a-zA-Z0-9._-]+$/)
        ]
      ],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(60)]],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: passwordsMatchValidator }
  );

  submit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const { username, password } = this.registerForm.getRawValue();

    this.authService
      .register({ username, password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/carta']);
        },
        error: err => {
          this.loading.set(false);
          this.errorMessage.set(extractHttpErrorMessage(err, 'No se pudo completar el registro.'));
        }
      });
  }
}
