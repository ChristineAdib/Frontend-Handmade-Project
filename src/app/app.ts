import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Header } from "./shared/header/header";
import { AuthService } from './auth/Services/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  protected readonly title = signal('handmade');
  protected readonly showCustomerHeader = signal<boolean>(true);

  constructor() {
    this.updateHeaderVisibility(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.updateHeaderVisibility(event.urlAfterRedirects));
    this.authService.authChange$.subscribe(() => this.updateHeaderVisibility(this.router.url));
  }

  private updateHeaderVisibility(url: string): void {
    const isSeller = this.authService.isLoggedIn() && (this.authService.getUser()?.roles?.includes('Seller') ?? false);
    const isCreatorRoute = url.startsWith('/seller') || url.startsWith('/become-seller');
    this.showCustomerHeader.set(!isCreatorRoute && !isSeller);
  }
}
