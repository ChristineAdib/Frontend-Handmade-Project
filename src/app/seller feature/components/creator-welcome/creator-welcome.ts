import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  QueryList,
  signal,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LanguageService } from '../../../core/services/language.service';
import { AuthService } from '../../../auth/Services/auth';

@Component({
  selector: 'app-creator-welcome',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './creator-welcome.html',
  styleUrl: './creator-welcome.css',
})
export class CreatorWelcome implements OnInit, AfterViewInit, OnDestroy {
  protected readonly langService = inject(LanguageService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  readonly scrollPercent = signal<number>(0);

  @ViewChild('pageRoot') pageRoot?: ElementRef<HTMLElement>;
  @ViewChild('journeyTrack') journeyTrack?: ElementRef<HTMLElement>;
  @ViewChild('yarnClip') yarnClip?: ElementRef<HTMLElement>;
  @ViewChild('rollingBall') rollingBall?: ElementRef<HTMLElement>;
  @ViewChild('frame1') frame1?: ElementRef<HTMLImageElement>;
  @ViewChild('frame2') frame2?: ElementRef<HTMLImageElement>;
  @ViewChild('frame3') frame3?: ElementRef<HTMLImageElement>;
  @ViewChild('frame4') frame4?: ElementRef<HTMLImageElement>;
  @ViewChild('frame5') frame5?: ElementRef<HTMLImageElement>;
  @ViewChildren('milestone') milestones?: QueryList<ElementRef<HTMLElement>>;
  @ViewChild('finalCta') finalCta?: ElementRef<HTMLElement>;

  private gsapCtx?: gsap.Context;

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.authService.navigateAfterAuth(this.router);
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.scrollPercent.set(100);
      if (this.frame5?.nativeElement) this.frame5.nativeElement.style.opacity = '1';
      return;
    }

    this.initScrollAnimations();
  }

  private initScrollAnimations(): void {
    const rootEl = this.pageRoot?.nativeElement;
    const trackEl = this.journeyTrack?.nativeElement;
    if (!rootEl || !trackEl) return;

    this.gsapCtx = gsap.context(() => {
      // 1. Crossfade the 5 high-res background frames across the full page scroll (0% -> 100%)
      const frames = [
        this.frame1?.nativeElement,
        this.frame2?.nativeElement,
        this.frame3?.nativeElement,
        this.frame4?.nativeElement,
        this.frame5?.nativeElement,
      ].filter((el): el is HTMLImageElement => !!el);

      const bgTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: rootEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          onUpdate: (self) => {
            this.scrollPercent.set(Math.round(self.progress * 100));
          },
        },
      });

      if (frames.length === 5) {
        bgTimeline
          .to(frames[1], { opacity: 1, duration: 0.25, ease: 'none' }, 0.12)
          .to(frames[2], { opacity: 1, duration: 0.25, ease: 'none' }, 0.37)
          .to(frames[3], { opacity: 1, duration: 0.25, ease: 'none' }, 0.62)
          .to(frames[4], { opacity: 1, duration: 0.25, ease: 'none' }, 0.84);
      }

      // 2. Synced unrolling yarn clip + rolling yarn ball (exact 1:1 from ball)
      const clipEl = this.yarnClip?.nativeElement;
      const ballEl = this.rollingBall?.nativeElement;
      if (clipEl && ballEl) {
        const laneSvg = clipEl.querySelector('.cw-lane-svg') as HTMLElement | null;
        if (laneSvg) {
          laneSvg.style.height = `${trackEl.offsetHeight}px`;
        }

        const yarnTl = gsap.timeline({
          scrollTrigger: {
            trigger: trackEl,
            start: 'top 65%',
            end: 'bottom 85%',
            scrub: true,
            onRefresh: () => {
              if (laneSvg) laneSvg.style.height = `${trackEl.offsetHeight}px`;
            },
          },
        });

        yarnTl
          .to(clipEl, {
            height: () => trackEl.offsetHeight,
            ease: 'none',
            duration: 1,
          }, 0)
          .to(ballEl, {
            y: () => trackEl.offsetHeight,
            rotation: 720,
            ease: 'none',
            duration: 1,
          }, 0);
      }

      // 3. Milestones & Final CTA reveal
      this.milestones?.forEach((ref) => {
        gsap.from(ref.nativeElement, {
          y: 22,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: ref.nativeElement,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      if (this.finalCta?.nativeElement) {
        gsap.from(this.finalCta.nativeElement, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: this.finalCta.nativeElement,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        });
      }
    }, rootEl);
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }
}
