import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FioSessionService } from '../services/fio-session.service';

export const fioResultGuard: CanActivateFn = () => {
  const session = inject(FioSessionService);
  const router = inject(Router);
  if (session.result()) {
    return true;
  }
  return router.createUrlTree(['/']);
};