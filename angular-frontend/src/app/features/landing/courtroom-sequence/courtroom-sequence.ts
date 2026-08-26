import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, PLATFORM_ID, Inject, NgZone, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, Gavel } from 'lucide-angular';

@Component({
  selector: 'app-courtroom-sequence',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './courtroom-sequence.html',
  styleUrls: ['./courtroom-sequence.css']
})
export class CourtroomSequenceComponent implements AfterViewInit, OnDestroy {
  readonly Gavel = Gavel;
  @ViewChild('canvasElement') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('scrollContainer') containerRef!: ElementRef<HTMLElement>;
  @ViewChild('introDiagram') introDiagramRef!: ElementRef<HTMLElement>;

  @Output() introFinished = new EventEmitter<boolean>();
  private lastIntroState = false;

  private context!: CanvasRenderingContext2D;
  readonly totalFrames = 300;
  
  // Image cache and loading tracking
  private images: (HTMLImageElement | null)[] = new Array(this.totalFrames + 1).fill(null);
  private loadingSet = new Set<number>();
  private activeDownloads = 0;
  private readonly maxConcurrentDownloads = 6;
  private priorityQueue: number[] = [];
  
  // Frame animation state
  targetFrameIndex = 1;
  private renderedFrameFloat = 1;
  currentDrawnIndex = -1;
  private animationFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private lastTime = 0;
  
  // Public state for UI hints
  scrollProgress = 0;
  private currentMilestone = -1;
  loadedFramesCount = 0;
  isLoadingInitial = true;
  isReducedMotion = false;
  isBrowser = false;
  
  // Scroll and velocity detection
  private lastScrollY = 0;
  private lastScrollTime = 0;
  private scrollDirection: 'down' | 'up' = 'down';
  private scrollHandler: () => void;
  
  // Canvas cached layout
  private cachedCanvasWidth = 0;
  private cachedCanvasHeight = 0;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    this.scrollHandler = this.onWindowScroll.bind(this);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) return;
    this.context = ctx;

    // Handle ResizeObserver with basic debouncing
    let resizeTimeout: any;
    this.resizeObserver = new ResizeObserver(() => {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.resizeCanvas();
      }, 50);
    });
    this.resizeObserver.observe(this.containerRef.nativeElement);

    if (this.isReducedMotion) {
      this.loadFrame(1).then(img => {
        this.images[1] = img;
        this.isLoadingInitial = false;
        this.resizeCanvas();
        this.drawFrameImage(img);
        this.cdr.detectChanges();
      });
      return;
    }

    // Passive scroll listener outside angular to prevent constant Change Detection loops
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.scrollHandler, { passive: true });
      
      this.loadFrame(1).then(img => {
        this.images[1] = img;
        this.resizeCanvas();
        this.drawFrameImage(img);
        this.currentDrawnIndex = 1;
        this.loadedFramesCount = 1;

        this.prioritizeQueue(1, 'down', 0);

        this.ngZone.run(() => {
          this.isLoadingInitial = false;
          this.cdr.detectChanges();
        });
        
        // Force initial DOM state for the intro diagram so it loads in the first instance
        this.onWindowScroll();
      });

      this.lastTime = performance.now();
      this.startRenderLoop();
    });
  }

  ngOnDestroy(): void {
    if (this.isBrowser) {
      window.removeEventListener('scroll', this.scrollHandler);
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
      }
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
      }
    }
  }

  private getFrameUrl(index: number): string {
    const padded = index.toString().padStart(3, '0');
    return `/assets/courtroom-sequence/ezgif-frame-${padded}.jpg?v=2`;
  }

  private loadFrame(index: number): Promise<HTMLImageElement> {
    if (this.images[index] && this.images[index]!.naturalWidth > 0) {
      return Promise.resolve(this.images[index]!);
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        if ('decode' in img) {
          // Decode asynchronously so it does not block the main thread frame rendering
          img.decode().then(() => resolve(img)).catch(() => resolve(img));
        } else {
          resolve(img);
        }
      };
      img.onerror = (err) => reject(err);
      img.src = this.getFrameUrl(index);
    });
  }

  /**
   * Generates a brand new priority queue based on target frame and velocity
   */
  private prioritizeQueue(target: number, direction: 'down' | 'up', velocity: number): void {
    // Dynamic preloading window based on scroll speed
    const isFast = velocity > 0.4;
    const lookAhead = isFast ? 80 : 35;
    const lookBehind = isFast ? 5 : 15;
    
    const newQueue: number[] = [];
    const added = new Set<number>();

    const enqueue = (idx: number) => {
      if (idx >= 1 && idx <= this.totalFrames && !added.has(idx)) {
        if (!this.images[idx] || this.images[idx]!.naturalWidth === 0) {
           if (!this.loadingSet.has(idx)) {
             newQueue.push(idx);
           }
        }
        added.add(idx);
      }
    };
    
    if (direction === 'down') {
      for (let i = 0; i <= lookAhead; i++) enqueue(target + i);
      for (let i = 1; i <= lookBehind; i++) enqueue(target - i);
    } else {
      for (let i = 0; i <= lookAhead; i++) enqueue(target - i);
      for (let i = 1; i <= lookBehind; i++) enqueue(target + i);
    }

    // Add rest of missing frames at low priority
    for (let i = 1; i <= this.totalFrames; i++) enqueue(i);

    this.priorityQueue = newQueue;
    this.processQueue();
  }

  private processQueue(): void {
    while (this.activeDownloads < this.maxConcurrentDownloads && this.priorityQueue.length > 0) {
      const nextIndex = this.priorityQueue.shift();
      if (!nextIndex) break;

      if (this.images[nextIndex] && this.images[nextIndex]!.naturalWidth > 0) continue;

      this.activeDownloads++;
      this.loadingSet.add(nextIndex);

      this.loadFrame(nextIndex)
        .then(img => {
          this.images[nextIndex] = img;
          const wasUnder10 = this.loadedFramesCount < 10;
          this.loadedFramesCount++;
          this.loadingSet.delete(nextIndex);
          this.activeDownloads--;

          // Draw instantly if this happens to be our precise target frame and we haven't drawn it
          if (Math.round(this.renderedFrameFloat) === nextIndex && this.currentDrawnIndex !== nextIndex) {
            this.drawFrameImage(img);
            this.currentDrawnIndex = nextIndex;
          }
          
          if (wasUnder10 && this.loadedFramesCount >= 10) {
            this.ngZone.run(() => this.cdr.detectChanges());
          }

          this.processQueue();
        })
        .catch(() => {
          this.loadingSet.delete(nextIndex);
          this.activeDownloads--;
          this.processQueue();
        });
    }
  }

  /**
   * Look strictly within a ±15 frame playback buffer to avoid severe visual jumps
   */
  private findClosestLoadedFrame(desiredIndex: number): HTMLImageElement | null {
    if (this.images[desiredIndex] && this.images[desiredIndex]!.naturalWidth > 0) {
      return this.images[desiredIndex];
    }
    
    // Prefer searching in current direction first, up to 15 frames max
    let delta = 1;
    const maxBuffer = 15;
    
    while (delta <= maxBuffer) {
      const forward = this.scrollDirection === 'down' ? desiredIndex + delta : desiredIndex - delta;
      const backward = this.scrollDirection === 'down' ? desiredIndex - delta : desiredIndex + delta;
      
      if (forward >= 1 && forward <= this.totalFrames && this.images[forward] && this.images[forward]!.naturalWidth > 0) {
        return this.images[forward];
      }
      if (backward >= 1 && backward <= this.totalFrames && this.images[backward] && this.images[backward]!.naturalWidth > 0) {
        return this.images[backward];
      }
      delta++;
    }

    // If nothing close is available, return whatever is currently drawn to avoid blanking/jumping
    if (this.currentDrawnIndex > 0 && this.images[this.currentDrawnIndex]) {
       return this.images[this.currentDrawnIndex];
    }

    return null;
  }

  private resizeCanvas(): void {
    if (!this.canvasRef || !this.context) return;
    const canvas = this.canvasRef.nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    const newW = Math.round(width * dpr);
    const newH = Math.round(height * dpr);

    if (this.cachedCanvasWidth !== newW || this.cachedCanvasHeight !== newH) {
      canvas.width = newW;
      canvas.height = newH;
      this.cachedCanvasWidth = newW;
      this.cachedCanvasHeight = newH;
      
      const activeFrame = Math.max(1, Math.min(this.totalFrames, Math.round(this.renderedFrameFloat)));
      const img = this.images[activeFrame] || this.findClosestLoadedFrame(activeFrame);
      if (img) {
        this.drawFrameImage(img);
      }
    }
  }

  private drawFrameImage(img: HTMLImageElement): void {
    if (!img || img.naturalWidth === 0 || !this.context || this.cachedCanvasWidth === 0) return;

    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;
    const scale = Math.max(this.cachedCanvasWidth / imgW, this.cachedCanvasHeight / imgH);
    
    const drawWidth = imgW * scale;
    const drawHeight = imgH * scale;
    const offsetX = (this.cachedCanvasWidth - drawWidth) / 2;
    
    let offsetY = (this.cachedCanvasHeight - drawHeight) / 2;
    if (drawHeight > this.cachedCanvasHeight) {
      const maxBottomVisibleOffset = this.cachedCanvasHeight - drawHeight + (24 * (window.devicePixelRatio || 1));
      offsetY = Math.min(0, Math.max(maxBottomVisibleOffset, (this.cachedCanvasHeight - drawHeight) * 0.72));
    }

    this.context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  private startRenderLoop(): void {
    const loop = (timestamp: number) => {
      if (this.isReducedMotion) return;

      if (!this.lastTime) this.lastTime = timestamp;
      const deltaTime = timestamp - this.lastTime;
      this.lastTime = timestamp;

      const diff = this.targetFrameIndex - this.renderedFrameFloat;
      
      // 1 - Math.exp(-smoothing * dt) provides framerate-independent exponential smoothing
      const smoothingConstant = Math.abs(diff) > 20 ? 0.012 : 0.008;
      const alpha = 1 - Math.exp(-smoothingConstant * deltaTime);

      if (Math.abs(diff) < 0.02) {
        this.renderedFrameFloat = this.targetFrameIndex;
      } else {
        this.renderedFrameFloat += diff * alpha;
      }

      const frameToDraw = Math.max(1, Math.min(this.totalFrames, Math.round(this.renderedFrameFloat)));

      if (frameToDraw !== this.currentDrawnIndex) {
        const img = this.findClosestLoadedFrame(frameToDraw);
        if (img) {
          this.drawFrameImage(img);
          this.currentDrawnIndex = frameToDraw;
        }
      }

      this.animationFrameId = requestAnimationFrame(loop);
    };

    this.animationFrameId = requestAnimationFrame(loop);
  }

  private getMilestoneBucket(progress: number): number {
    if (progress < 0.12) return 0;
    if (progress < 0.25) return 1;
    if (progress < 0.50) return 2;
    if (progress < 0.75) return 3;
    if (progress < 0.92) return 4;
    return 5;
  }

  private onWindowScroll(): void {
    if (!this.isBrowser || this.isReducedMotion || !this.containerRef) return;

    const currentY = window.scrollY || window.pageYOffset || 0;
    const now = performance.now();
    
    let velocity = 0;
    if (now - this.lastScrollTime > 0) {
       velocity = Math.abs(currentY - this.lastScrollY) / (now - this.lastScrollTime);
    }
    
    this.scrollDirection = currentY >= this.lastScrollY ? 'down' : 'up';
    this.lastScrollY = currentY;
    this.lastScrollTime = now;

    const container = this.containerRef.nativeElement;
    const rect = container.getBoundingClientRect();
    const containerTop = rect.top;
    const containerHeight = rect.height;
    const viewportHeight = window.innerHeight;

    const scrollableDistance = containerHeight - viewportHeight;
    let progress = 0;

    if (containerTop > 0) {
      progress = 0;
    } else if (containerTop < -scrollableDistance) {
      progress = 1;
    } else {
      progress = -containerTop / scrollableDistance;
    }
    
    const scrubProgress = Math.min(1, progress / 0.88);
    const newTarget = Math.min(this.totalFrames, Math.max(1, Math.floor(scrubProgress * (this.totalFrames - 1)) + 1));
    
    if (newTarget !== this.targetFrameIndex) {
      this.targetFrameIndex = newTarget;
      this.prioritizeQueue(this.targetFrameIndex, this.scrollDirection, velocity);
    }

    const oldMilestone = this.currentMilestone;
    const newMilestone = this.getMilestoneBucket(progress);
    
    this.scrollProgress = progress;
    
    // Only trigger Angular Change Detection when crossing a logical boundary used in the template
    if (oldMilestone !== newMilestone) {
      this.currentMilestone = newMilestone;
      this.ngZone.run(() => {
        this.cdr.detectChanges();
      });
    }

    // Direct DOM manipulation for buttery smooth diagram fly-through outside Angular CD
    if (this.introDiagramRef) {
      const diagram = this.introDiagramRef.nativeElement;
      const canvas = this.canvasRef?.nativeElement;
      if (progress > 0.12) {
        // Only apply these static styles ONCE when crossing the threshold to prevent layout thrashing
        if (!this.lastIntroState) {
          diagram.style.opacity = '0';
          diagram.style.display = 'none';
          
          if (canvas) canvas.style.opacity = '1';
          
          this.lastIntroState = true;
          this.ngZone.run(() => this.introFinished.emit(true));
        }
      } else {
        // Subtle, buttery smooth scale using exponential curve
        const opacity = Math.max(0, 1 - Math.pow(progress / 0.12, 1.2));
        const scale = 1 + Math.pow(progress * 15, 1.15);
        
        if (this.lastIntroState) {
          diagram.style.display = 'flex';
        }
        diagram.style.opacity = opacity.toString();
        // Force GPU hardware acceleration for smooth anti-aliased scaling
        diagram.style.transform = `scale3d(${scale}, ${scale}, 1) translateZ(0)`;
        
        if (canvas) {
          // Starts at 0.2 so the courtroom is visible but heavily tinted by the pastel background
          let canvasOpacity = 0.2 + (0.8 * Math.pow(progress / 0.12, 1.25));
          canvas.style.opacity = canvasOpacity.toString();
        }
        
        if (this.lastIntroState) {
          this.lastIntroState = false;
          this.ngZone.run(() => this.introFinished.emit(false));
        }
      }
    }
  }
}
