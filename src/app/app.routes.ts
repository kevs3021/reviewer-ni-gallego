import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { FirebaseService } from './core/services/firebase.service';

const authGuard = () => {
  const currentUser = inject(FirebaseService).currentUser();
  return currentUser ? true : inject(Router).parseUrl('/home');
};

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./landing/home/home.component')
      .then(m => m.HomeComponent)
  },
  {
    path: 'about',
    loadComponent: () => import('./landing/about/about.component')
      .then(m => m.AboutComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./landing/contact/contact.component')
      .then(m => m.ContactComponent)
  },
  {
    path: 'simulation',
    loadComponent: () => import('./landing/simulation/simulation.component')
      .then(m => m.SimulationComponent)
  },
  {
    path: 'app',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/home/home.component')
          .then(m => m.HomeComponent)
      },
      {
        path: 'upload',
        loadComponent: () => import('./features/upload/upload.component')
          .then(m => m.UploadComponent)
      },
      {
        path: 'reviewer/:id',
        loadComponent: () => import('./features/reviewer/reviewer.component')
          .then(m => m.ReviewerComponent)
      },
      {
        path: 'reviewer-viewer/:id',
        loadComponent: () => import('./features/reviewer-viewer/reviewer-viewer.component')
          .then(m => m.ReviewerViewerComponent)
      },
      {
        path: 'competitive/:id',
        loadComponent: () => import('./features/competitive/competitive.component')
          .then(m => m.CompetitiveComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
