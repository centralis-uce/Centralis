import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { messageOf } from '../../core/http-error';
import { institutionalEmail } from '../../core/validators';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Sign in</h1>
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <label for="email">Institutional email</label>
      <input id="email" type="email" formControlName="email" [attr.aria-invalid]="email.invalid && email.touched" />
      @if (email.touched && email.errors) {
        <p role="alert">
          @if (email.errors['required']) { Email is required. }
          @else if (email.errors['email']) { Invalid email address format. }
          @else if (email.errors['institutionalEmail']) { Only &#64;uce.edu.ec institutional emails are allowed. }
        </p>
      }
      <label for="password">Password</label>
      <input id="password" type="password" formControlName="password" [attr.aria-invalid]="password.invalid && password.touched" />
      @if (password.touched && password.errors) {
        <p role="alert">Password must contain at least 8 characters.</p>
      }
      @if (serverError()) { <p role="alert">{{ serverError() }}</p> }
      <button type="submit" [disabled]="form.invalid || loading()">
        @if (loading()) { Signing in... } @else { Sign in }
      </button>
    </form>
  `,
  styles: [
    `
      form { display: flex; flex-direction: column; gap: 8px; max-width: 360px; }
      input { padding: 8px; border: 1px solid #d9d4c7; border-radius: 8px; }
      input[aria-invalid='true'] { border-color: #dc2626; }
      p[role='alert'] { color: #dc2626; font-size: 13px; margin: 0; }
      button { padding: 10px; border: 0; border-radius: 8px; background: #b4502a; color: #fff; font-weight: 600; }
      button:disabled { background: #d9d4c7; }
    `
  ]
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email, institutionalEmail]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });
  protected readonly loading = signal(false);
  protected readonly serverError = signal('');

  protected get email() { return this.form.controls.email; }
  protected get password() { return this.form.controls.password; }

  protected submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.serverError.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email.trim().toLowerCase(), password).subscribe({
      next: () => void this.router.navigateByUrl('/documents'),
      error: (error: HttpErrorResponse) => {
        this.serverError.set(messageOf(error));
        this.loading.set(false);
      }
    });
  }
}
