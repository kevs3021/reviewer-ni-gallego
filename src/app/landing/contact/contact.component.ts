import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, RouterLink, HeaderComponent, FooterComponent],
  template: `
    <app-header></app-header>
    <main class="max-w-2xl mx-auto px-4 py-8">
      <div class="glass-panel p-8 card-hover">
        <h1 class="text-4xl font-extrabold text-slate-800 mb-2 text-center">
          Get In Touch
        </h1>
        <p class="text-slate-600 text-center mb-8">
          Have questions or feedback? We'd love to hear from you!
        </p>
        
        @if (isSubmitted()) {
          <div class="bg-green-100 border border-green-400 rounded-xl p-6 text-center animate-in">
            <div class="text-4xl mb-4">✅</div>
            <h3 class="text-xl font-bold text-green-700 mb-2">Message Sent!</h3>
            <p class="text-green-600">Thank you for reaching out. We'll get back to you soon.</p>
          </div>
        } @else {
          <form (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Name</label>
              <input 
                type="text" 
                [(ngModel)]="name"
                name="name"
                required
                class="input-field"
                placeholder="Your name"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input 
                type="email" 
                [(ngModel)]="email"
                name="email"
                required
                class="input-field"
                placeholder="your@email.com"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Subject</label>
              <select 
                [(ngModel)]="subject"
                name="subject"
                required
                class="input-field"
              >
                <option value="">Select a subject</option>
                <option value="feedback">General Feedback</option>
                <option value="bug">Report a Bug</option>
                <option value="feature">Feature Request</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Message</label>
              <textarea 
                [(ngModel)]="message"
                name="message"
                required
                rows="5"
                class="input-field resize-none"
                placeholder="Your message..."
              ></textarea>
            </div>
            
            <button 
              type="submit" 
              class="btn-primary w-full"
              [disabled]="!isFormValid()"
            >
              Send Message
            </button>
          </form>
        }
        
        <div class="mt-8 pt-8 border-t border-white/20">
          <h3 class="text-lg font-semibold text-slate-800 mb-4 text-center">Other Ways to Connect</h3>
          <div class="flex justify-center gap-6">
            <a href="mailto:hello@gallego.dev" class="text-slate-600 hover:text-primary transition-colors flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              hello&#64;gallego.dev
            </a>
            <a href="https://github.com" target="_blank" class="text-slate-600 hover:text-primary transition-colors flex items-center gap-2">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3.005.405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `
})
export class ContactComponent {
  name = '';
  email = '';
  subject = '';
  message = '';
  isSubmitted = signal(false);

  isFormValid(): boolean {
    return !!(this.name && this.email && this.subject && this.message);
  }

  onSubmit() {
    if (this.isFormValid()) {
      console.log('Form submitted:', { name: this.name, email: this.email, subject: this.subject, message: this.message });
      this.isSubmitted.set(true);
    }
  }
}