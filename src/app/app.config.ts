import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),

    provideFirebaseApp(() =>
      initializeApp({
        apiKey: 'AIzaSyCF887Z0s0eqVEoznCLNeRyclVBPJhQBPA',
        authDomain: 'tre-nursery.firebaseapp.com',
        projectId: 'tre-nursery',
        storageBucket: 'tre-nursery.firebasestorage.app',
        messagingSenderId: '556645937362',
        appId: '1:556645937362:web:19be9ad994c5e8c027bd0b',
      }),
    ),

    provideFirestore(() => getFirestore()),
  ],
};
