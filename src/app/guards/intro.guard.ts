import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

export const INTRO_KEY = 'has-seen';

@Injectable({
  providedIn: 'root'
})
export class IntroGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(): boolean {
    const hasSeenIntro = localStorage.getItem(INTRO_KEY);
    console.log('hasSeenIntro:', hasSeenIntro);

    if (hasSeenIntro) {
      return true;
    } else {
      this.router.navigateByUrl('/intro', { replaceUrl: true });
      return false; // Evita el acceso a la ruta protegida
    }
  }
}
