import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CollectionsComponent } from './pages/collection/collections.component';
import { AuthLayoutComponent } from './shared/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './shared/main-layout/main-layout.component';
import { RegisterComponent } from './pages/register/register.component';
import { ForgotpasswordCompoenent } from './pages/forgot-password/forgot-password.compoenent';
import { PasswordComponent } from './pages/forgot-password/password-component/password.component';
import { authGuard } from './guards/auth.guard';
import { AdminComponent } from './pages/admin/admin.component';
import { roleGuard } from './guards/role.guard';
import { NotFoundComponent } from './shared/not-found/not-found.component';
import { AddtocartComponent } from './pages/add-to-cart/add-to-cart.component';
import { WishlistComponent } from './pages/wishlist/wishlist.component';
export const routes: Routes = [
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: '', component: LoginComponent },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'forgotpassword', component: ForgotpasswordCompoenent },
      { path: 'password', component: PasswordComponent },
      { path: 'admin-login', component: AdminComponent }
    ]
  },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent, canActivate: [roleGuard] },
      { path: 'collections', component: CollectionsComponent },
      { path: 'addtocart', component: AddtocartComponent },
      { path: 'user-collection', component: WishlistComponent },
      {
        path: 'admin',
        component: DashboardComponent,
        canActivate: [roleGuard]
      }
    ]
  },

  { path: '**', component: NotFoundComponent }
];
