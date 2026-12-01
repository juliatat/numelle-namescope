import { Routes } from '@angular/router';
import { fioResultGuard } from './core/guards/fio-result.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/fio-calculator/pages/fio-input.page').then((m) => m.FioInputPage),
  },
  {
    path: 'result',
    canActivate: [fioResultGuard],
    loadComponent: () =>
      import('./features/results/pages/fio-results.page').then((m) => m.FioResultsPage),
  },
  { path: '**', redirectTo: '' },
];