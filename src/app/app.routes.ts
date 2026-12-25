import { Routes } from '@angular/router';
import { AuthComponent } from './auth/components/auth.component/auth.component';
import { authGuard } from './auth/guards/authGard';
import { customerOnlyGuard } from './auth/guards/customerOnlyGuard';
import { HomeComponent } from './home/home/home';
import { WishlistPageComponent } from './wishlist feature/components/wishlist-page/wishlist-page';
import { SellerDashboard } from './seller feature/components/seller-dashboard/seller-dashboard';
import { Overview } from './seller feature/components/overview/overview';
import { MyProducts } from './seller feature/components/my-products/my-products';
import { AddProduct } from './seller feature/components/add-product/add-product';
import { Orders } from './seller feature/components/orders/orders';
import { Followers } from './seller feature/components/followers/followers';
import { Earnings } from './seller feature/components/earnings/earnings';
import { Settings } from './seller feature/components/settings/settings';
import { MyProfile } from './seller feature/components/my-profile/my-profile';
import { roleGuard } from './auth/guards/roleGard';
import { Header } from './shared/header/header';

// Navbar Feature Components
import { About } from './navbar feature/components/about/about';
import { Contact } from './navbar feature/components/contact/contact';
import { NotFound } from './navbar feature/components/not-found/not-found';

// Products Feature Components
import { Products } from './products feature/components/products/products';
import { ProductDetail } from './products feature/components/product-detail/product-detail';
import { ProductApi } from './products feature/components/product-api/product-api';
import { SearchProducts } from './products feature/components/search-products/search-products';

export const routes: Routes = [
  { path: 'header', component: Header },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  
  // Navbar / General pages
  { path: 'home', component: HomeComponent, canActivate: [customerOnlyGuard] },
  { path: 'about', component: About, canActivate: [customerOnlyGuard] },
  { path: 'contact', component: Contact, canActivate: [customerOnlyGuard] },

  { path: 'login', component: AuthComponent },
  { path: 'login-api', component: AuthComponent }, // Navbar login link fallback
  { path: 'register', component: AuthComponent },
  { path: 'forgot-password', loadComponent: () => import('./auth/components/forgot-password/forgot-password.component').then(c => c.ForgotPasswordComponent) },
  { path: 'reset-password', loadComponent: () => import('./auth/components/reset-password/reset-password.component').then(c => c.ResetPasswordComponent) },
  
  // Role-based profile redirect
  {
    path: 'profile',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },

  // { path: 'wishlist', component: WishlistPageComponent , canActivate: [authGuard] },
  { path: 'dashboard', loadComponent: () => import('./user feature/components/dashboard/dashboard.component').then(c => c.DashboardComponent), canActivate: [authGuard, customerOnlyGuard, roleGuard], data: { roles: ['Buyer', 'Seller'] } },
  { path: 'profile/edit', loadComponent: () => import('./user feature/components/edit-profile/edit-profile.component').then(c => c.EditProfileComponent), canActivate: [authGuard, customerOnlyGuard, roleGuard], data: { roles: ['Buyer', 'Seller'] } },

  // Products
  { path: 'products', component: Products, canActivate: [customerOnlyGuard] },
  { path: 'products/:id', component: ProductDetail, canActivate: [customerOnlyGuard] },
  { path: 'products-api', component: ProductApi, canActivate: [customerOnlyGuard] },
  { path: 'search-products', component: SearchProducts, canActivate: [customerOnlyGuard] },
  { path: 'wishlist', component: WishlistPageComponent, canActivate: [authGuard, customerOnlyGuard] },

  // Orders & Cart
  { path: 'orders', loadComponent: () => import('./orders/components/order-list/order-list.component').then(c => c.OrderListComponent), canActivate: [authGuard, customerOnlyGuard] },
  { path: 'orders/:id', loadComponent: () => import('./orders/components/order-detail/order-detail.component').then(c => c.OrderDetailComponent), canActivate: [authGuard, customerOnlyGuard] },
  { path: 'checkout', loadComponent: () => import('./orders/components/checkout/checkout.component').then(c => c.CheckoutComponent), canActivate: [authGuard, customerOnlyGuard] },
  { path: 'cart', loadComponent: () => import('./orders/components/cart-page/cart-page.component').then(c => c.CartPageComponent), canActivate: [authGuard, customerOnlyGuard] },

  // Payments
  { path: 'payment/callback', loadComponent: () => import('./payments/components/payment-callback/payment-callback.component').then(c => c.PaymentCallbackComponent), canActivate: [customerOnlyGuard] },
  { path: 'payment/:orderId', loadComponent: () => import('./payments/components/payment-page/payment-page.component').then(c => c.PaymentPageComponent), canActivate: [authGuard, customerOnlyGuard] },

  // Chat
  { path: 'chat', loadComponent: () => import('./Chat/components/chat.component').then(c => c.ChatComponent), canActivate: [authGuard, customerOnlyGuard] },
  { path: 'chat/:shopId', loadComponent: () => import('./Chat/components/chat.component').then(c => c.ChatComponent), canActivate: [authGuard, customerOnlyGuard] },
  { path: 'become-seller', loadComponent: () => import('./shop feature/components/become-seller/become-seller.component').then(c => c.BecomeSellerComponent), canActivate: [authGuard] },

  
  // Seller Dashboard with nested routes
  // Seller Dashboard
  {
    path: 'seller',
    component: SellerDashboard,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Seller'] },
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: Overview },
      { path: 'products', component: MyProducts },
      { path: 'products/edit/:id', component: AddProduct },
      { path: 'orders', component: Orders },
      { path: 'followers', component: Followers },
      { path: 'earnings', component: Earnings },
      { path: 'chat', loadComponent: () => import('./Chat/components/chat.component').then(c => c.ChatComponent) },
      { path: 'chat/:shopId', loadComponent: () => import('./Chat/components/chat.component').then(c => c.ChatComponent) },
      { path: 'settings', component: Settings },
      { path: 'profile', component: MyProfile },
    ]
  },

  // Specific shop sub-routes BEFORE parameterized shop/:id
  {
    path: 'shop/orders',
    redirectTo: () => {
      const userString = localStorage.getItem('user');
      if (userString) {
        try {
          const user = JSON.parse(userString);
          if (user.roles?.includes('Seller')) {
            return '/seller/orders';
          }
        } catch (e) {
          console.error('Error parsing user role for shop orders redirect', e);
        }
      }
      return '/orders';
    }
  },

  // Public shop list
  { path: 'shops', loadComponent: () => import('./shop feature/components/shop-list/shop-list').then(c => c.ShopListComponent), canActivate: [customerOnlyGuard] },

  // Public shop page
  { path: 'shop/:id', loadComponent: () => import('./shop feature/components/shop-public/shop-public').then(c => c.ShopPublic), canActivate: [customerOnlyGuard] },

  // Wildcard fallback
  { path: '**', component: NotFound }
];
