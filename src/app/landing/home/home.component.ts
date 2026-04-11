import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, inject, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { FirebaseService } from '../../core/services/firebase.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-landing-home',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  template: `
    <app-header></app-header>

    <main class="relative overflow-hidden">
      <div
        class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(251,207,232,0.6)_0,_transparent_32%),radial-gradient(circle_at_top_right,_rgba(244,114,182,0.18)_0,_transparent_28%),linear-gradient(180deg,#fff7fb_0%,#ffffff_45%,#fdf2f8_100%)] dark:hidden"
      ></div>
      <div
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30rem] bg-[radial-gradient(circle_at_50%_0%,rgba(236,72,153,0.18),transparent_65%)] dark:hidden"
      ></div>

      <section class="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-12">
        <div class="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div class="lg:col-span-5 xl:col-span-4">
            <h1 class="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl dark:text-slate-50">
              Turn study materials into
              <span class="bg-gradient-to-r from-pink-600 via-rose-500 to-fuchsia-500 bg-clip-text text-transparent dark:from-pink-300 dark:via-rose-200 dark:to-fuchsia-200">
                polished quiz experiences.
              </span>
            </h1>

            <p class="mt-5 max-w-lg text-lg leading-8 text-slate-600 dark:text-slate-300">
              Upload a PDF or PPTX and turn it into a clean, classroom-ready quiz experience in minutes.
            </p>

            <div class="mt-8 flex flex-col gap-4 sm:flex-row">
              @if (currentUser()) {
                <a
                  routerLink="/app/upload"
                  class="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-pink-500/25 transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-pink-500/35 dark:from-pink-500 dark:to-rose-400"
                >
                  Create a quiz
                </a>
                <a
                  routerLink="/app/dashboard"
                  class="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white/85 px-6 py-3 text-base font-semibold text-slate-700 shadow-sm transition duration-500 ease-out hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-pink-200"
                >
                  Open dashboard
                </a>
              } @else {
                <button
                  (click)="signIn()"
                  class="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-pink-500/25 transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-pink-500/35 dark:from-pink-500 dark:to-rose-400"
                >
                  Get started
                </button>
                <a
                  routerLink="/about"
                  class="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white/85 px-6 py-3 text-base font-semibold text-slate-700 shadow-sm transition duration-500 ease-out hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-pink-200"
                >
                  Learn more
                </a>
              }
            </div>
          </div>

          <div class="lg:col-span-7 xl:col-span-8">
            <div class="relative mx-auto mt-0 sm:-mt-4 lg:-mt-8" style="perspective: 1600px; max-width: calc(50rem - 10px);">
              <div class="absolute inset-0 rounded-[2.5rem] bg-[radial-gradient(circle_at_50%_40%,rgba(251,207,232,0.4),transparent_35%),radial-gradient(circle_at_20%_20%,rgba(244,114,182,0.18),transparent_18%),radial-gradient(circle_at_80%_25%,rgba(236,72,153,0.16),transparent_22%)] blur-2xl dark:bg-[radial-gradient(circle_at_50%_40%,rgba(157,23,77,0.22),transparent_35%),radial-gradient(circle_at_20%_20%,rgba(124,58,237,0.12),transparent_18%),radial-gradient(circle_at_80%_25%,rgba(236,72,153,0.12),transparent_22%)]"></div>
              <div class="relative min-h-[40rem] overflow-visible rounded-[2rem] border border-pink-100/80 bg-white/70 p-4 shadow-[0_40px_90px_-35px_rgba(190,24,93,0.42)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/70 dark:shadow-[0_40px_90px_-35px_rgba(2,6,23,0.85)] sm:min-h-[27rem] sm:p-5 lg:min-h-[29rem]" style="transform-style: preserve-3d;">
                <div class="absolute inset-x-12 bottom-4 h-16 rounded-full bg-pink-400/20 blur-3xl dark:bg-pink-700/20"></div>

                <div class="relative grid h-full grid-cols-1 gap-4 translate-y-0 sm:grid-cols-12 sm:gap-6 sm:translate-y-2">
                  <div class="flex flex-col gap-4 pt-2 sm:col-span-4 sm:pt-4">
                    <div class="rounded-[1.5rem] border border-pink-100 bg-white/90 p-4 shadow-[0_20px_45px_-20px_rgba(190,24,93,0.3)] dark:border-pink-900/30 dark:bg-slate-950/80" style="transform: rotateX(8deg) rotateZ(-8deg) translateY(2px);">
                      <div class="flex items-center justify-between">
                        <span class="rounded-full bg-pink-50 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-pink-700 dark:bg-pink-950/40 dark:text-pink-200">PPTX</span>
                        <span class="text-[0.7rem] font-medium text-slate-500 dark:text-slate-400">Slides</span>
                      </div>
                      <div class="mt-5 flex items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/10 to-pink-500/10 py-5 dark:from-fuchsia-400/10 dark:to-pink-400/10">
                        <svg class="h-14 w-14 text-fuchsia-500 dark:text-fuchsia-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M7 3h5l5 5v13H7V3z" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M12 3v5h5" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M9 12h6M9 15h6" />
                        </svg>
                      </div>
                      <p class="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">Presentation deck</p>
                      <p class="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">Key points become guided questions.</p>
                    </div>
                  </div>

                  <div class="flex items-start justify-center pt-2 sm:col-span-4 sm:pt-6">
                    <div class="w-full max-w-[18rem] rounded-[2rem] border border-pink-100 bg-white/90 p-4 shadow-[0_24px_50px_-20px_rgba(190,24,93,0.34)] dark:border-pink-900/30 dark:bg-slate-950/85" style="transform: rotateX(8deg) rotateZ(-4deg) translateY(2px);">
                      <div class="flex items-center justify-between">
                        <span class="rounded-full bg-pink-50 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-pink-700 dark:bg-pink-950/40 dark:text-pink-200">PDF</span>
                        <span class="text-[0.7rem] font-medium text-slate-500 dark:text-slate-400">Lesson notes</span>
                      </div>
                      <div class="mt-5 flex items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500/10 to-rose-500/10 py-5 dark:from-pink-400/10 dark:to-rose-400/10">
                        <svg class="h-14 w-14 text-pink-500 dark:text-pink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M7 3h5l5 5v13H7V3z" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M12 3v5h5" />
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M9 13h6M9 16h6" />
                        </svg>
                      </div>
                      <p class="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">Lesson notes</p>
                      <p class="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">Dense reading becomes quiz-ready prompts.</p>
                    </div>
                  </div>

                  <div class="flex flex-col items-center gap-4 pt-2 sm:col-span-4 sm:items-end sm:gap-6 sm:pt-8">
                    <div class="w-full max-w-[19rem] rounded-[1.9rem] border border-pink-100 bg-white/95 p-3 shadow-[0_28px_60px_-24px_rgba(190,24,93,0.38)] dark:border-slate-700 dark:bg-slate-950/85" style="transform: rotateX(8deg) rotateZ(5deg) translateY(22px);">
                      <div class="rounded-[1.4rem] border border-slate-100 bg-slate-50/90 p-4 dark:border-slate-700 dark:bg-slate-900">
                        <div class="flex items-center justify-between">
                          <div class="flex items-center gap-2">
                            <span class="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
                            <span class="h-2.5 w-2.5 rounded-full bg-amber-300"></span>
                            <span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                          </div>
                          <div class="h-3 w-20 rounded-full bg-slate-200/90 dark:bg-slate-700"></div>
                        </div>
                        <div class="mt-4 flex items-start justify-between gap-4">
                          <div>
                            <p class="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-pink-500 dark:text-pink-300">Multiple choice</p>
                            <h3 class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">Which format works best for review?</h3>
                          </div>
                          <div class="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-700 dark:bg-pink-950/40 dark:text-pink-200">02 / 05</div>
                        </div>
                        <div class="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                          <div class="h-2 w-1/2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500"></div>
                        </div>
                        <div class="mt-4 grid gap-3">
                          <div class="rounded-2xl border border-pink-200 bg-pink-50 px-4 py-3 shadow-sm dark:border-pink-900/50 dark:bg-pink-950/40">
                            <p class="text-sm font-semibold text-pink-700 dark:text-pink-200">A. PDF notes</p>
                          </div>
                          <div class="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                            <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">B. PPT slides</p>
                          </div>
                          <div class="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                            <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">C. Review quiz</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section #featureSection class="relative overflow-hidden py-20 sm:py-24 lg:py-28">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl">
            <p class="text-xs font-semibold uppercase tracking-[0.35em] text-pink-500 dark:text-pink-300">Core flow</p>
            <h2 class="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-50 sm:text-4xl">
              Document processing, interactive play, review and insights.
            </h2>
            <p class="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
              The core flow turns uploaded materials into structured questions, guided play, and clear review insights.
            </p>
          </div>
        </div>

        @if (isMobileFeatureRail) {
          <div #featureRailBox class="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8 lg:hidden">
            <div class="rounded-[2.25rem] border border-pink-100/80 bg-white/70 p-4 shadow-[0_30px_70px_-30px_rgba(190,24,93,0.25)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/70">
              <div class="-mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <div class="flex w-max gap-4 snap-x snap-mandatory">
                  @for (card of featureCards; track card.title) {
                    <article class="w-[16.5rem] snap-start rounded-[2rem] border border-pink-100 bg-white/90 p-5 shadow-[0_24px_60px_-28px_rgba(190,24,93,0.28)] backdrop-blur dark:border-pink-900/40 dark:bg-slate-900/85">
                      <div class="flex items-start justify-between gap-4">
                        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-50 text-sm font-semibold text-pink-700 dark:bg-pink-950/40 dark:text-pink-200">
                          {{ card.badge }}
                        </div>
                      </div>
                      <div class="mt-6">
                        <h3 class="text-xl font-semibold text-slate-900 dark:text-slate-50">
                          {{ card.title }}
                        </h3>
                        <p class="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                          {{ card.text }}
                        </p>
                      </div>
                    </article>
                  }
                </div>
              </div>
            </div>
          </div>
        } @else {
          <div #featureRailBox class="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
            <div #featurePinBox class="relative h-[30rem] overflow-hidden rounded-[2.5rem] border border-pink-100/80 bg-white/70 p-5 shadow-[0_40px_90px_-35px_rgba(190,24,93,0.32)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/70 dark:shadow-[0_40px_90px_-35px_rgba(2,6,23,0.85)] sm:h-[31rem] lg:h-[32rem]">
              <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,207,232,0.28)_0,_transparent_32%),radial-gradient(circle_at_top_right,_rgba(244,114,182,0.12)_0,_transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.35)_0%,rgba(255,255,255,0.08)_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(190,24,93,0.12)_0,_transparent_32%),radial-gradient(circle_at_top_right,_rgba(124,58,237,0.1)_0,_transparent_24%),linear-gradient(180deg,rgba(15,23,42,0.4)_0%,rgba(15,23,42,0.08)_100%)]"></div>

              <div class="relative flex h-full items-center overflow-hidden">
                <div #featureTrack class="flex w-max items-center gap-6 pr-24 sm:pr-36 lg:pr-48 will-change-transform">
                  @for (card of featureCards; track card.title) {
                    <article data-feature-card class="flex min-w-[82vw] max-w-[42rem] flex-col justify-between rounded-[2rem] border border-pink-100 bg-white/90 p-6 shadow-[0_30px_80px_-35px_rgba(190,24,93,0.3)] backdrop-blur transition duration-500 ease-out hover:-translate-y-1 dark:border-pink-900/40 dark:bg-slate-900/85 sm:min-w-[32rem] lg:min-w-[34rem]">
                      <div class="flex items-start justify-between gap-4">
                        <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-sm font-semibold text-pink-700 dark:bg-pink-950/40 dark:text-pink-200">
                          {{ card.badge }}
                        </div>
                      </div>
                      <div class="mt-8">
                        <h2 class="text-2xl font-semibold text-slate-900 dark:text-slate-50">
                          {{ card.title }}
                        </h2>
                        <p class="mt-3 max-w-xl text-slate-600 leading-8 dark:text-slate-300">
                          {{ card.text }}
                        </p>
                      </div>
                    </article>
                  }
                </div>
              </div>
            </div>
          </div>
        }
      </section>

      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div class="lg:col-span-4">
            <p class="text-xs font-semibold uppercase tracking-[0.35em] text-pink-500 dark:text-pink-300">How it works</p>
            <h2 class="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-50">
              From upload to review in four steps.
            </h2>
            <p class="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
              The experience stays clean from the first upload to the final score review.
            </p>
          </div>

          <div class="lg:col-span-8 grid gap-4 md:grid-cols-2">
            @for (step of steps; track step.title) {
              <article class="rounded-[1.5rem] border border-pink-100 bg-white/85 p-6 shadow-sm backdrop-blur dark:border-pink-900/40 dark:bg-slate-900/80">
                <div class="flex items-start gap-4">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-sm font-semibold text-white shadow-sm dark:from-pink-400 dark:to-rose-400">
                    {{ step.step }}
                  </div>
                  <div>
                    <h3 class="text-xl font-semibold text-slate-900 dark:text-slate-50">
                      {{ step.title }}
                    </h3>
                    <p class="mt-2 text-slate-600 leading-7 dark:text-slate-300">
                      {{ step.text }}
                    </p>
                  </div>
                </div>
              </article>
            }
          </div>
        </div>
      </section>

      <section class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-[2.25rem] border border-pink-200 bg-gradient-to-r from-pink-50 via-white to-rose-50 px-6 py-12 text-slate-950 shadow-[0_30px_80px_-30px_rgba(190,24,93,0.18)] transition duration-500 ease-out sm:px-8 lg:px-12 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-50 dark:shadow-[0_30px_80px_-30px_rgba(2,6,23,0.75)]">
          <div class="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div class="lg:col-span-8">
              <p class="text-xs font-semibold uppercase tracking-[0.35em] text-pink-600 dark:text-pink-300">
                Ready to launch
              </p>
              <h2 class="mt-3 text-3xl font-semibold text-slate-950 dark:text-slate-50 sm:text-4xl">
                Build a better quiz workflow for your next class.
              </h2>
              <p class="mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
                Start with one upload, review the output, and share a cleaner assessment experience with less setup.
              </p>
            </div>

            <div class="lg:col-span-4 flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              @if (currentUser()) {
                <a
                  routerLink="/app/upload"
                  class="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-pink-500/25 transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-pink-500/35 dark:from-pink-500 dark:to-rose-400"
                >
                  Create a quiz
                </a>
                <a
                  routerLink="/app/dashboard"
                  class="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white/80 px-6 py-3 text-base font-semibold text-slate-700 shadow-sm transition duration-500 ease-out hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:border-white/25 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  Open dashboard
                </a>
              } @else {
                <button
                  (click)="signIn()"
                  class="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-pink-500/25 transition duration-500 ease-out hover:-translate-y-0.5 hover:shadow-pink-500/35 dark:from-pink-500 dark:to-rose-400"
                >
                  Get started
                </button>
                <a
                  routerLink="/about"
                  class="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white/80 px-6 py-3 text-base font-semibold text-slate-700 shadow-sm transition duration-500 ease-out hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:border-white/25 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  Learn more
                </a>
              }
            </div>
          </div>
        </div>
      </section>
    </main>

    <app-footer></app-footer>
  `,
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private firebaseService = inject(FirebaseService);

  currentUser = this.firebaseService.currentUser;
  isMobileFeatureRail = false;
  private featureScrollTrigger?: ScrollTrigger;
  private featureScrollContext?: gsap.Context;

  @ViewChild('featureSection') featureSection?: ElementRef<HTMLElement>;
  @ViewChild('featureRailBox') featureRailBox?: ElementRef<HTMLElement>;
  @ViewChild('featurePinBox') featurePinBox?: ElementRef<HTMLElement>;
  @ViewChild('featureTrack') featureTrack?: ElementRef<HTMLElement>;

  readonly featureCards = [
    {
      badge: '01',
      title: 'Document processing',
      text: 'Transform educational content into a quiz-ready structure with a workflow that feels straightforward from the first step.',
    },
    {
      badge: '02',
      title: 'Interactive play',
      text: 'Keep learners engaged with a quiz experience that feels organized, responsive, and easy to follow.',
    },
    {
      badge: '03',
      title: 'Review and insights',
      text: 'Present results in a cleaner format so it is easier to review performance and make follow-up decisions.',
    },
  ];

  readonly steps = [
    {
      step: '01',
      title: 'Upload materials',
      text: 'Add a PDF or PPTX file and start from the source content you already use.',
    },
    {
      step: '02',
      title: 'Review the draft',
      text: 'Check the generated quiz structure and confirm the material before sharing it.',
    },
    {
      step: '03',
      title: 'Launch the quiz',
      text: 'Move from preparation to delivery with a smoother experience for students and facilitators.',
    },
    {
      step: '04',
      title: 'Track results',
      text: 'Use the results view to understand progress and review performance after each session.',
    },
  ];

  async signIn() {
    try {
      await this.firebaseService.signInWithGoogle();
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  }

  ngAfterViewInit() {
    this.syncFeatureRailMode();
    queueMicrotask(() => this.setupFeatureScrollTrigger());
  }

  ngOnDestroy() {
    this.destroyFeatureScrollTrigger();
  }

  @HostListener('window:resize')
  onWindowResize() {
    this.syncFeatureRailMode();
    this.refreshFeatureScrollTrigger();
  }

  private syncFeatureRailMode() {
    this.isMobileFeatureRail = window.innerWidth < 640;
    if (this.isMobileFeatureRail) {
      this.destroyFeatureScrollTrigger();
    }
  }

  private setupFeatureScrollTrigger() {
    this.destroyFeatureScrollTrigger();

    if (this.isMobileFeatureRail) {
      return;
    }

    const railBox = this.featurePinBox?.nativeElement ?? this.featureRailBox?.nativeElement;
    const track = this.featureTrack?.nativeElement;

    if (!railBox || !track) {
      return;
    }

    this.featureScrollContext = gsap.context(() => {
      const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-feature-card]'));
      const getTravelDistance = () => Math.max(0, track.scrollWidth - railBox.clientWidth);
      const getEndDistance = () => getTravelDistance() + Math.max(window.innerWidth * 0.8, railBox.clientWidth * 0.75);
      const setTrackSkew = gsap.quickTo(track, 'skewX', { duration: 0.62, ease: 'power2.out' });
      const cardSetters = cards.map((card) => ({
        setRotate: gsap.quickTo(card, 'rotateZ', { duration: 0.62, ease: 'power2.out' }),
      }));

      this.featureScrollTrigger = ScrollTrigger.create({
        trigger: railBox,
        start: 'center center',
        end: () => `+=${getEndDistance()}`,
        pin: true,
        pinSpacing: true,
        scrub: 2,
        anticipatePin: 0,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const travelDistance = getTravelDistance();
          const progressX = -travelDistance * self.progress;
          gsap.set(track, { x: progressX });

          const velocity = Math.abs(self.getVelocity());
          const intensity = Math.min(1, velocity / 4200);
          const direction = self.direction || 1;
          const skew = direction * intensity * 1.8;

          setTrackSkew(skew * 0.15);

          if (cardSetters.length) {
            cardSetters.forEach(({ setRotate }) => {
              setRotate(skew * 0.12);
            });
          }
        },
        onRefresh: () => {
          const travelDistance = getTravelDistance();
          gsap.set(track, { x: -travelDistance * (this.featureScrollTrigger?.progress ?? 0), skewX: 0 });
          cardSetters.forEach(({ setRotate }) => {
            setRotate(0);
          });
        },
      });
    }, this.hostRef.nativeElement);
  }

  private refreshFeatureScrollTrigger() {
    if (this.isMobileFeatureRail) {
      return;
    }

    if (!this.featureScrollTrigger) {
      this.setupFeatureScrollTrigger();
      return;
    }

    this.featureScrollTrigger.refresh();
  }

  private destroyFeatureScrollTrigger() {
    this.featureScrollTrigger?.kill();
    this.featureScrollTrigger = undefined;
    this.featureScrollContext?.revert();
    this.featureScrollContext = undefined;

    if (this.featureTrack?.nativeElement) {
      gsap.set(this.featureTrack.nativeElement, { clearProps: 'transform' });
    }

    const cards = this.featureTrack?.nativeElement.querySelectorAll<HTMLElement>('[data-feature-card]');
    cards?.forEach((card) => {
      gsap.set(card, { clearProps: 'transform' });
    });
  }
}
