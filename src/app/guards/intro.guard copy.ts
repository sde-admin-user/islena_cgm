import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { StorageService } from '../services/storage-service';

export const INTRO_KEY = 'has-seen';

@Injectable({
  providedIn: 'root'
})
export class IntroGuard implements CanActivate {

  constructor(private router: Router, private storageService: StorageService) {}

  async canActivate(): Promise<boolean> {
    const hasSeenIntro = await this.storageService.get(INTRO_KEY);
    console.log('hasSeenIntro:', hasSeenIntro);

    if (hasSeenIntro) {
      return true;
    } else {
      this.router.navigateByUrl('/intro', { replaceUrl: true });
      return false; // Evita el acceso a la ruta protegida
    }
  }
}
