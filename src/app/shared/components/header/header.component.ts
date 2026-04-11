import { Component, inject, Input } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FirebaseService } from '../../../core/services/firebase.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="fixed top-0 left-0 right-0 z-50 border-b border-pink-100/80 bg-white/80 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80">
      <div class="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div class="md:hidden">
          <div class="flex items-center justify-between gap-3">
            <a routerLink="/home" class="flex items-center gap-3 rounded-full border border-pink-100/80 bg-white/90 px-3 py-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-pink-100/40 dark:border-slate-700 dark:bg-slate-900/75">
              <span class="flex h-11 w-11 items-center justify-center rounded-2xl border border-pink-100 bg-white/95 shadow-[0_12px_30px_-12px_rgba(190,24,93,0.35)] dark:border-white/10 dark:bg-slate-950/90">
                <img src="/assets/logo.png" alt="Reviewer ni Gallego Logo" class="h-7 w-7 object-contain brightness-110">
              </span>
              <span class="block">
                <span class="block text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-pink-500">
                  Reviewer
                </span>
                <span class="block text-base font-bold text-slate-900 dark:text-slate-50">
                  ni Gallego
                </span>
              </span>
            </a>

            @if (isAppPage) {
              <a routerLink="/home" class="btn-secondary rounded-full px-4 py-2 text-sm">
                Home
              </a>
            } @else {
              @if (currentUser()) {
                <button (click)="signOut()" class="btn-secondary rounded-full px-4 py-2 text-sm">
                  Sign Out
                </button>
              } @else {
                <button (click)="signIn()" class="btn-primary rounded-full px-4 py-2 text-sm">
                  Sign In
                </button>
              }
            }
          </div>

          <div class="mt-3 flex flex-wrap items-center gap-2">
            @if (isAppPage) {
              <a routerLink="/app/dashboard" routerLinkActive="bg-pink-500 text-white shadow-sm shadow-pink-500/20 dark:bg-pink-500 dark:text-white" [routerLinkActiveOptions]="{ exact: true }" class="min-w-[9.5rem] flex-1 rounded-full border border-pink-100 bg-white/85 px-4 py-2 text-center text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Dashboard
              </a>
              <a routerLink="/app/upload" routerLinkActive="bg-pink-500 text-white shadow-sm shadow-pink-500/20 dark:bg-pink-500 dark:text-white" [routerLinkActiveOptions]="{ exact: true }" class="min-w-[9.5rem] flex-1 rounded-full border border-pink-100 bg-white/85 px-4 py-2 text-center text-sm font-medium text-pink-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-pink-300 dark:hover:bg-pink-500/10 dark:hover:text-pink-200">
                Create
              </a>
            } @else {
              <a routerLink="/home" class="min-w-[7rem] flex-1 rounded-full border border-pink-100 bg-white/85 px-4 py-2 text-center text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Home
              </a>
              <a routerLink="/simulation" class="min-w-[7rem] flex-1 rounded-full border border-pink-100 bg-white/85 px-4 py-2 text-center text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Simulation
              </a>
              <a routerLink="/about" class="min-w-[7rem] flex-1 rounded-full border border-pink-100 bg-white/85 px-4 py-2 text-center text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                About
              </a>
              <a routerLink="/contact" class="min-w-[7rem] flex-1 rounded-full border border-pink-100 bg-white/85 px-4 py-2 text-center text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Contact
              </a>
            }
          </div>
        </div>

        <div class="hidden md:flex items-center justify-between gap-3">
          <a routerLink="/home" class="flex items-center gap-3 rounded-full border border-pink-100/80 bg-white/90 px-3 py-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-pink-100/40 dark:border-slate-700 dark:bg-slate-900/75">
            <span class="flex h-11 w-11 items-center justify-center rounded-2xl border border-pink-100 bg-white/95 shadow-[0_12px_30px_-12px_rgba(190,24,93,0.35)] dark:border-white/10 dark:bg-slate-950/90">
              <img src="/assets/logo.png" alt="Reviewer ni Gallego Logo" class="h-7 w-7 object-contain brightness-110">
            </span>
            <span class="hidden sm:block">
              <span class="block text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-pink-500">
                Reviewer
              </span>
              <span class="block text-base font-bold text-slate-900 dark:text-slate-50">
                ni Gallego
              </span>
            </span>
          </a>

          @if (isAppPage) {
            <nav class="flex items-center gap-1 rounded-full border border-pink-100 bg-white/85 p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
              <a routerLink="/app/dashboard" routerLinkActive="bg-pink-500 text-white shadow-sm shadow-pink-500/20 dark:bg-pink-500 dark:text-white" [routerLinkActiveOptions]="{ exact: true }" class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Dashboard
              </a>
            </nav>

            <div class="flex items-center gap-3">
              <span class="hidden text-sm text-slate-600 sm:inline dark:text-slate-300">
                {{ currentUser()?.displayName }}
              </span>
              <a routerLink="/app/upload" class="btn-primary rounded-full px-4 py-2 text-sm">
                Create
              </a>
            </div>
          } @else {
            <nav class="flex items-center gap-1 rounded-full border border-pink-100 bg-white/85 p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900/75">
              <a routerLink="/home" class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Home
              </a>
              <a routerLink="/simulation" class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Simulation
              </a>
              <a routerLink="/about" class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                About
              </a>
              <a routerLink="/contact" class="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100">
                Contact
              </a>
            </nav>

            <div class="flex items-center gap-3">
              @if (currentUser()) {
                <span class="hidden text-sm text-slate-600 sm:inline dark:text-slate-300">
                  {{ currentUser()?.displayName }}
                </span>
                <button (click)="signOut()" class="btn-secondary rounded-full px-4 py-2 text-sm">
                  Sign Out
                </button>
              } @else {
                <button (click)="signIn()" class="btn-primary rounded-full px-4 py-2 text-sm">
                  Sign In with Google
                </button>
              }
            </div>
          }
        </div>
      </div>
    </header>
    <div class="h-32 sm:h-24 lg:h-20"></div>
  `
})
export class HeaderComponent {
  private firebaseService = inject(FirebaseService);
  private router = inject(Router);
  
  @Input() isAppPage = false;
  
  currentUser = this.firebaseService.currentUser;

  async signIn() {
    try {
      await this.firebaseService.signInWithGoogle();
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  }

  async signOut() {
    try {
      await this.firebaseService.signOut();
      this.router.navigate(['/home']);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  }
}
