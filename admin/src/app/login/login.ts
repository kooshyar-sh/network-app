import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../core/api';
import { TOKEN_KEY } from '../core/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <form class="card login" (ngSubmit)="submit()">
      <h1>پنل مدیریت هم‌شاخه</h1>
      <input name="phone" [(ngModel)]="phone" placeholder="شماره موبایل" autocomplete="username" />
      <input name="password" type="password" [(ngModel)]="password" placeholder="رمز عبور" autocomplete="current-password" />
      @if (error()) {
        <p class="error">{{ error() }}</p>
      }
      <button [disabled]="loading() || !phone || !password">ورود</button>
    </form>
  `,
})
export class Login {
  private api = inject(Api);
  private router = inject(Router);

  phone = '';
  password = '';
  error = signal('');
  loading = signal(false);

  submit() {
    this.error.set('');
    this.loading.set(true);
    this.api.login(this.phone, this.password).subscribe({
      next: ({ token, user }) => {
        this.loading.set(false);
        if (user.role !== 'ADMIN') {
          this.error.set('این حساب دسترسی ادمین ندارد');
          return;
        }
        sessionStorage.setItem(TOKEN_KEY, token);
        this.router.navigateByUrl('/');
      },
      error: (e) => {
        this.loading.set(false);
        this.error.set(e.error?.message ?? 'اتصال به سرور برقرار نشد');
      },
    });
  }
}
