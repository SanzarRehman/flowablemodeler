import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/bpmn',
    pathMatch: 'full'
  },
  {
    path: 'bpmn',
    loadChildren: () => import('./features/bpmn/bpmn-module').then(m => m.BpmnModule)
  },
  {
    path: 'dmn',
    loadChildren: () => import('./features/dmn/dmn-module').then(m => m.DmnModule)
  },
  {
    path: '**',
    redirectTo: '/bpmn'
  }
];
