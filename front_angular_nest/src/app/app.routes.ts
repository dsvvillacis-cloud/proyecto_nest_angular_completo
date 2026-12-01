import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
    { 
        path: 'admin', 
        loadChildren: () => import('./admin/admin.module').then(adm => adm.AdminModule),
        canActivate: [authGuard]
    },
    { path: 'auth', loadChildren: () => import('./auth/auth.module').then(aut => aut.AuthModule) },
    { path: '**', redirectTo: 'auth/login' },
];