import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="mt-auto border-t border-pink-100/80 bg-white/75 backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-950/80">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div class="lg:col-span-5">
            <div class="flex items-center gap-3">
              <span class="flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-100 bg-white/95 shadow-[0_12px_30px_-12px_rgba(190,24,93,0.35)] dark:border-white/10 dark:bg-slate-950/90">
                <img src="/assets/logo.png" alt="Reviewer ni Gallego Logo" class="h-7 w-7 object-contain brightness-110">
              </span>
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.35em] text-pink-500 dark:text-pink-300">Reviewer</p>
                <span class="block text-lg font-bold text-slate-950 dark:text-slate-50">ni Gallego</span>
              </div>
            </div>
          </div>

          <div class="lg:col-span-4">
            <h4 class="mb-4 font-semibold text-slate-950 dark:text-slate-50">Quick links</h4>
            <ul class="space-y-2">
              <li><a routerLink="/home" class="text-sm text-slate-600 transition-colors hover:text-pink-600 dark:text-slate-300">Home</a></li>
              <li><a routerLink="/simulation" class="text-sm text-slate-600 transition-colors hover:text-pink-600 dark:text-slate-300">Simulation</a></li>
              <li><a routerLink="/about" class="text-sm text-slate-600 transition-colors hover:text-pink-600 dark:text-slate-300">About</a></li>
              <li><a routerLink="/contact" class="text-sm text-slate-600 transition-colors hover:text-pink-600 dark:text-slate-300">Contact</a></li>
            </ul>
          </div>

          <div class="lg:col-span-3 lg:justify-self-end">
            <h4 class="mb-4 font-semibold text-slate-950 dark:text-slate-50">Dark mode</h4>
            <button
              type="button"
              (click)="toggleTheme()"
              class="inline-flex items-center gap-3 rounded-full border border-pink-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-pink-300 hover:bg-pink-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-800"
              [attr.aria-pressed]="themeService.isDarkMode()"
              [attr.aria-label]="themeService.isDarkMode() ? 'Switch to light mode' : 'Switch to dark mode'"
            >
              @if (themeService.isDarkMode()) {
                <svg class="h-5 w-5 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364 6.364-1.414-1.414M7.05 7.05 5.636 5.636m12.728 0-1.414 1.414M7.05 16.95l-1.414 1.414M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
                <span>Light mode</span>
              } @else {
                <svg class="h-5 w-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 1018.354 18.354a9.003 9.003 0 002-3z" />
                </svg>
                <span>Dark mode</span>
              }
            </button>
          </div>
        </div>

        <div class="mt-8 border-t border-pink-100 pt-6 text-center dark:border-slate-800">
          <p class="text-sm text-slate-500 dark:text-slate-400">
            2026 Reviewer ni Gallego. Built with Angular and Firebase.
          </p>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  themeService = inject(ThemeService);

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}
