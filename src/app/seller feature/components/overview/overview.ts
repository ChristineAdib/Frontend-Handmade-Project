import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ShopService } from '../../../shop feature/services/shop-service';
import { IShop } from '../../../shop feature/models/ishop';
import { IShopStats } from '../../../shop feature/models/ishop-stats';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview implements OnInit {
  private shopService = inject(ShopService);
  protected readonly langService = inject(LanguageService);

  shop = signal<IShop | null>(null);
  stats = signal<IShopStats | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  ngOnInit() {
    this.shopService.getMyShop().subscribe({
      next: res => {
        this.shop.set(res);
        this.shopService.getMyShopStats().subscribe({
          next: s => {
            this.stats.set(s);
            this.isLoading.set(false);
          },
          error: () => this.isLoading.set(false)
        });
      },
      error: err => {
        this.error.set(this.langService.currentLang() === 'ar' ? 'فشل تحميل بيانات المتجر' : 'Failed to load shop data');
        this.isLoading.set(false);
      }
    });
  }
}