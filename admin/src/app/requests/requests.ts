import { DatePipe } from '@angular/common';
import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Api, LeaderRequest, Status } from '../core/api';
import { TOKEN_KEY } from '../core/auth';

@Component({
  selector: 'app-requests',
  imports: [DatePipe],
  template: `
    <header>
      <h1>درخواست‌های لیدری</h1>
      <button class="ghost" (click)="logout()">خروج</button>
    </header>

    <nav>
      @for (tab of tabs; track tab.value) {
        <button [class.ghost]="status() !== tab.value" (click)="load(tab.value)">{{ tab.label }}</button>
      }
    </nav>

    @if (error()) {
      <p class="error">{{ error() }}</p>
    }

    @for (item of requests(); track item.id) {
      <article class="card">
        <h2>{{ item.user.fullName }}</h2>
        <dl>
          <dt>شرکت</dt><dd>{{ item.companyName }}</dd>
          <dt>کد بازاریابی</dt><dd>{{ item.marketerCode }}</dd>
          <dt>رتبه</dt><dd>{{ item.rankTitle }}</dd>
          <dt>تماس</dt><dd dir="ltr">{{ item.contactPhone }}</dd>
          <dt>حساب کاربری</dt><dd dir="ltr">{{ item.user.phone }}</dd>
          <dt>تاریخ</dt><dd>{{ toJalali(item.createdAt) }} - {{ item.createdAt | date: 'HH:mm' }}</dd>
          @if (item.adminNote) {
            <dt>توضیح</dt><dd>{{ item.adminNote }}</dd>
          }
        </dl>
        @if (item.status === 'PENDING') {
          <div class="actions">
            @if (item.proofFile) {
              <button class="ghost" (click)="showProof(item.id)">دیدن مدرک</button>
            }
            <button (click)="approve(item)">تأیید</button>
            <button class="danger" (click)="reject(item)">رد</button>
          </div>
        }
      </article>
    } @empty {
      <p class="muted">درخواستی نیست</p>
    }

    @if (image()) {
      <div class="overlay" (click)="closeProof()">
        <img [src]="image()" alt="مدرک" />
      </div>
    }
  `,
})
export class Requests implements OnDestroy {
  private api = inject(Api);
  private router = inject(Router);

  tabs: { value: Status; label: string }[] = [
    { value: 'PENDING', label: 'در انتظار' },
    { value: 'APPROVED', label: 'تأیید شده' },
    { value: 'REJECTED', label: 'رد شده' },
  ];
  status = signal<Status>('PENDING');
  requests = signal<LeaderRequest[]>([]);
  image = signal('');
  error = signal('');

  constructor() {
    this.load('PENDING');
  }

  load(status: Status) {
    this.status.set(status);
    this.error.set('');
    this.api.requests(status).subscribe({
      next: (list) => this.requests.set(list),
      error: (e) => this.fail(e),
    });
  }

  toJalali(iso: string) {
    return new Date(iso).toLocaleDateString('fa-IR');
  }

  showProof(id: string) {
    this.api.proof(id).subscribe({
      next: (blob) => this.image.set(URL.createObjectURL(blob)),
      error: () => this.error.set('تصویر باز نشد'),
    });
  }

  closeProof() {
    URL.revokeObjectURL(this.image());
    this.image.set('');
  }

  approve(item: LeaderRequest) {
    if (!confirm(`«${item.user.fullName}» به‌عنوان لیدر تأیید شود؟`)) return;
    this.review(item.id, true);
  }

  reject(item: LeaderRequest) {
    const note = prompt('دلیل رد (کاربر آن را می‌بیند):')?.trim();
    if (note) this.review(item.id, false, note);
  }

  logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    this.router.navigateByUrl('/login');
  }

  ngOnDestroy() {
    if (this.image()) this.closeProof();
  }

  private review(id: string, approve: boolean, note?: string) {
    this.api.review(id, approve, note).subscribe({
      next: () => this.load(this.status()),
      error: (e) => this.fail(e),
    });
  }

  private fail(e: { error?: { message?: string } }) {
    this.error.set(e.error?.message ?? 'اتصال به سرور برقرار نشد');
  }
}
