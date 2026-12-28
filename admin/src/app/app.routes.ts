import { Routes } from '@angular/router';
import { authGuard } from './core/auth';
import { Login } from './login/login';
import { Requests } from './requests/requests';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Requests, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
