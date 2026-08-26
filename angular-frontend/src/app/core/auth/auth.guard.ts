import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { filter, map } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // We need to wait for the loading state to be false before checking the user
  return toObservable(authService.isLoading).pipe(
    filter(isLoading => !isLoading),
    map(() => {
      if (authService.currentUser()) {
        return true;
      }
      return router.createUrlTree(['/login']);
    })
  );
};
