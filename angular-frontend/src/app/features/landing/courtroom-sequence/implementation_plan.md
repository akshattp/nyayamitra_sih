# Courtroom Sequence Cinematic Optimization Plan

## User Review Required
This plan outlines a significant architectural refactor of the `CourtroomSequenceComponent` to achieve maximum smoothness and cinematic quality, specifically addressing the stutter, frame-jumping, and refresh-rate inconsistencies described in the prompt.

Please review the proposed changes below. Once approved, I will implement them directly in `courtroom-sequence.ts`.

## Proposed Changes

### 1. Decoupled Scroll & Angular Change Detection
- **Passive Scroll Listener**: Remove `@HostListener` and manually attach a `{ passive: true }` scroll event listener outside the Angular zone using `ngZone.runOutsideAngular()`.
- **Milestone-Based Change Detection**: Instead of calling `cdr.detectChanges()` on every scroll pixel, calculate a "milestone bucket" (0 to 5) based on the current scroll progress thresholds (0.01, 0.25, 0.50, 0.75, 0.92). Angular will only run change detection when crossing a milestone, reducing CPU overhead by up to 95% during scrolling.

### 2. Time-Based Frame Interpolation
- **Frame-Rate Independence**: Replace the fixed lerp multipliers (`0.18` and `0.28`) with a `performance.now()` elapsed-time calculation.
- **Exponential Smoothing**: Implement `1 - Math.exp(-smoothingConstant * deltaTime)`. This ensures that the animation feels identical on a 60 Hz laptop screen and a 144 Hz gaming monitor.

### 3. Controlled Playback Buffer
- **Restricted Search**: Rewrite `findClosestLoadedFrame()`. Instead of falling back to *any* loaded frame, it will only search within a strict temporal window (e.g., ± 15 frames from the target).
- **Anti-Jumping**: If the target frame is not loaded, and no neighboring frames within the window are loaded, the canvas will hold the *currently displayed* frame rather than snapping to a random distant frame.

### 4. Velocity-Aware Preloading
- **Dynamic Preload Window**: Calculate scroll velocity (frames per millisecond).
  - **Slow/Stopped**: Preload a tight window (e.g., target ± 25 frames).
  - **Fast Scrubbing**: Aggressively preload in the direction of the scroll (e.g., current to current + 80 frames).
- **Priority Redistribution**: Completely rebuild the download queue when the target frame changes significantly, ordering strictly by proximity to the target.

### 5. Efficient Download Queue & Decoding
- **O(1) Checks**: Use Sets (`queuedSet`, `loadingSet`) to eliminate slow `indexOf` and `splice` array operations.
- **Non-Blocking Decode**: Preserve `img.decode()`, but wrap it safely so failures do not permanently lock the download slot.
- **Controlled Concurrency**: Limit active background downloads to a carefully chosen maximum (e.g., 6-8) to prevent browser network queue saturation.

### 6. Canvas & Render Loop Optimizations
- **Cached Dimensions**: Cache the calculated `object-fit: cover` dimensions and `devicePixelRatio`. Only recalculate these values when a ResizeObserver event fires, rather than every frame.
- **Redraw Mitigation**: The RAF loop will check if the integer frame index has actually changed before invoking `context.drawImage()`.

## Verification Plan
1. Test smooth scrolling at varying speeds to ensure no stuttering or lag.
2. Verify rapid direction changes don't cause frame popping.
3. Resize the window to ensure the canvas adapts without infinite redraw loops.
4. Verify Angular change detection fires only at UI milestone boundaries.
