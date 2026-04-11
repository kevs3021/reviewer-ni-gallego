import { Component, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ErrorHandlerService } from './core/services/error-handler.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="min-h-screen">
      <router-outlet />
      
      @for (toast of errorService.toasts(); track toast.id) {
        <div 
          class="fixed bottom-4 right-4 max-w-sm p-4 rounded-lg shadow-lg animate-in z-50"
          [class.bg-red-100]="toast.severity === 'error'"
          [class.border-red-400]="toast.severity === 'error'"
          [class.bg-yellow-100]="toast.severity === 'warning'"
          [class.border-yellow-400]="toast.severity === 'warning'"
          [class.bg-blue-100]="toast.severity === 'info'"
          [class.border-blue-400]="toast.severity === 'info'"
          [class.border]="true"
        >
          <div class="flex items-start justify-between gap-2">
            <p class="text-sm font-medium" 
              [class.text-red-700]="toast.severity === 'error'"
              [class.text-yellow-700]="toast.severity === 'warning'"
              [class.text-blue-700]="toast.severity === 'info'"
            >
              {{ toast.message }}
            </p>
            <button 
              (click)="errorService.dismissToast(toast.id)"
              class="text-slate-500 hover:text-slate-700"
            >
              X
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AppComponent {
  errorService = inject(ErrorHandlerService);
  themeService = inject(ThemeService);
  private document = inject(DOCUMENT);

  constructor() {
    effect(() => {
      const isDarkMode = this.themeService.isDarkMode();
      this.document.documentElement.classList.toggle('dark', isDarkMode);
      this.document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    });
  }
}
