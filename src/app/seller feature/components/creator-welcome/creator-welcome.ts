import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { LanguageService } from '../../../core/services/language.service';
import { AuthService } from '../../../auth/Services/auth';

@Component({
  selector: 'app-creator-welcome',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './creator-welcome.html',
  styleUrl: './creator-welcome.css',
})
export class CreatorWelcome implements OnInit {
  protected readonly langService = inject(LanguageService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.authService.navigateAfterAuth(this.router);
    }
  }
}
