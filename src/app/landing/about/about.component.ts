import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  template: `
    <app-header></app-header>
    <main class="max-w-4xl mx-auto px-4 py-8">
      <div class="glass-panel p-8 card-hover">
        <h1 class="text-4xl font-extrabold text-slate-800 mb-6 text-center">
          About <span class="text-gradient">Reviewer ni Gallego</span>
        </h1>
        
        <div class="prose prose-slate max-w-none">
          <p class="text-lg text-slate-600 mb-6">
            Reviewer ni Gallego is a gamified learning web application that transforms 
            educational documents (PDF and PPTX) into interactive quiz games through 
            AI-powered content extraction.
          </p>
          
          <h2 class="text-2xl font-bold text-slate-800 mt-8 mb-4">Project Goal</h2>
          <p class="text-slate-600 mb-6">
            This was actually made while I am still studying in my university, and the main 
            goal was to create a tool that could help students review their study materials in 
            a more engaging way. I wanted to leverage AI to automate the quiz creation process, 
            making it easier for students to test their knowledge and retain information.  
          </p>
          
          <h2 class="text-2xl font-bold text-slate-800 mt-8 mb-4">Features</h2>
          <ul class="space-y-3 mb-6">
            <li class="flex items-start gap-3">
              <span class="text-primary text-xl">✓</span>
              <span class="text-slate-600"><strong>AI-Powered Generation:</strong> Automatically create quizzes from your study materials</span>
            </li>
            <li class="flex items-start gap-3">
              <span class="text-primary text-xl">✓</span>
              <span class="text-slate-600"><strong>Solo Study Mode:</strong> Review at your own pace with immediate feedback</span>
            </li>
            <li class="flex items-start gap-3">
              <span class="text-primary text-xl">✓</span>
              <span class="text-slate-600"><strong>Competitive Multiplayer:</strong> Play with friends on a single device with real-time leaderboards</span>
            </li>
            <li class="flex items-start gap-3">
              <span class="text-primary text-xl">✓</span>
              <span class="text-slate-600"><strong>Offline Support:</strong> Access your quizzes even without internet</span>
            </li>
            <li class="flex items-start gap-3">
              <span class="text-primary text-xl">✓</span>
              <span class="text-slate-600"><strong>Modern Design:</strong> Clean, professional visual system UI</span>
            </li>
          </ul>
          
          <h2 class="text-2xl font-bold text-slate-800 mt-8 mb-4">Technology Stack</h2>
          <div class="grid md:grid-cols-2 gap-4 mb-6">
            <div class="bg-white/30 p-4 rounded-xl">
              <h3 class="font-semibold text-slate-800">Frontend</h3>
              <p class="text-slate-600 text-sm">Angular 18+ with Signals</p>
            </div>
            <div class="bg-white/30 p-4 rounded-xl">
              <h3 class="font-semibold text-slate-800">Styling</h3>
              <p class="text-slate-600 text-sm">Tailwind CSS with custom theme</p>
            </div>
            <div class="bg-white/30 p-4 rounded-xl">
              <h3 class="font-semibold text-slate-800">Backend</h3>
              <p class="text-slate-600 text-sm">Firebase Cloud Functions</p>
            </div>
            <div class="bg-white/30 p-4 rounded-xl">
              <h3 class="font-semibold text-slate-800">AI</h3>
              <p class="text-slate-600 text-sm">Qwen / OpenAI Integration</p>
            </div>
          </div>
          
          <h2 class="text-2xl font-bold text-slate-800 mt-8 mb-4">For Developers</h2>
          <p class="text-slate-600 mb-4">
            This project is built with Angular 18 using modern features like Signals for 
            state management, standalone components, and lazy loading. The design 
            follows a glassmorphic aesthetic with a restrained, professional color palette.
          </p>
          <p class="text-slate-600">
            Technologies: Angular, Tailwind CSS, Capacitor, Firebase, IndexedDB, PDF.js, JSZip
          </p>
        </div>
        
        <div class="mt-8 text-center">
          <a routerLink="/contact" class="btn-primary">Get In Touch</a>
        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `
})
export class AboutComponent {}
