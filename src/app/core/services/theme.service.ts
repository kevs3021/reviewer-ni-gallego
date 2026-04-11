import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'reviewer-theme';
  private readonly document = inject(DOCUMENT);
  private readonly theme = signal<ThemeMode>(this.getInitialTheme());
  private switchTimer: ReturnType<typeof setTimeout> | undefined;

  readonly isDarkMode = computed(() => this.theme() === 'dark');

  setTheme(mode: ThemeMode) {
    this.animateSwitch();
    this.theme.set(mode);
    this.persistTheme(mode);
  }

  toggleTheme() {
    this.setTheme(this.isDarkMode() ? 'light' : 'dark');
  }

  private getInitialTheme(): ThemeMode {
    if (typeof window === 'undefined') {
      return 'light';
    }

    const storedTheme = window.localStorage.getItem(this.storageKey);
    if (storedTheme === 'light' || storedTheme === 'dark') {
      return storedTheme;
    }

    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
    return prefersDark ? 'dark' : 'light';
  }

  private persistTheme(mode: ThemeMode) {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(this.storageKey, mode);
    }
  }

  private animateSwitch() {
    const root = this.document.documentElement;
    root.classList.add('theme-switching');

    if (this.switchTimer) {
      clearTimeout(this.switchTimer);
    }

    this.switchTimer = setTimeout(() => {
      root.classList.remove('theme-switching');
      this.switchTimer = undefined;
    }, 450);
  }
}
