import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../Services/auth';
import { LoginComponent } from '../auth.component/loginComponent/login.component/login.component';
import { RegisterComponent } from '../registerComponent/register.component/register.component';
import { OtpComponent } from '../auth.component/otpComponent/otp.component/otp.component';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, LoginComponent, RegisterComponent, OtpComponent],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  auth  = inject(AuthService);
  route = inject(ActivatedRoute);
  private router = inject(Router);
  protected readonly langService = inject(LanguageService);

  constructor() {
    const path = this.route.snapshot.routeConfig?.path;
    if (path === 'register') this.auth.activeTab.set('register');
    else                     this.auth.activeTab.set('login');
  }

  selectGoogleRole(role: 'Buyer' | 'Seller'): void {
    const user = this.auth.getUser();
    if (user?.email) {
      try {
        localStorage.setItem(`google_role_chosen_${user.email}`, role);
      } catch {
        // ignore storage errors
      }
    }
    this.auth.showGoogleRoleModal.set(false);
    if (role === 'Seller') {
      this.router.navigate(['/become-seller']);
    } else {
      this.router.navigate(['/home']);
    }
  }
}