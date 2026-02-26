import { Routes } from '@angular/router';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Public auth routes
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: 'login', loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'signup', loadComponent: () => import('./auth/signup/signup.component').then(m => m.SignupComponent) }
    ]
  },
  {
    path: 'patients/:id/test-slip',
    loadComponent: () => import('./pages/patients/test-slip/test-slip.component').then(m => m.TestSlipComponent),
    canActivate: [AuthGuard, RoleGuard],
    data: { allowedRoles: ['RECEPTIONIST', 'ADMIN'] }
  },

  // Protected app routes
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN'] }
      },
      {
        path: 'lab',
        loadComponent: () => import('./pages/lab/lab.component').then(m => m.LabComponent),
        canActivate: [RoleGuard],
        data: { allowedRoles: ['ADMIN'] }
      },
      {
        path: 'reception',
        children: [
          { path: '', loadComponent: () => import('./pages/reception/reception.component').then(m => m.ReceptionComponent)},
        ],
        canActivate: [RoleGuard],
        data: { allowedRoles: ['RECEPTIONIST', 'ADMIN'] }
      },

      {
        path: 'patients',
        children: [
          { path: '', loadComponent: () => import('./pages/patients/patient-list/patient-list.component').then(m => m.PatientListComponent) },
          { path: ':id', loadComponent: () => import('./pages/patients/patient-detail/patient-detail.component').then(m => m.PatientDetailComponent) },
          { path: 'edit/:id', loadComponent: () => import('./pages/patients/patient-edit/patient-edit.component').then(m => m.PatientEditComponent) },
//           { path: ':id/test-slip', loadComponent: () => import('./pages/patients/test-slip/test-slip.component').then(m => m.TestSlipComponent)}
        ],
        canActivate: [RoleGuard],
        data: { allowedRoles: ['RECEPTIONIST', 'ADMIN'] }
      },
//       {
//         path: 'appointments',
//         loadComponent: () => import('./pages/appointments/appointments.component').then(m => m.AppointmentsComponent)
//       },
//       {
//         path: 'reports',
//         loadComponent: () => import('./pages/reports/reports.component').then(m => m.ReportsComponent)
//       },
//       {
//         path: 'settings',
//         loadComponent: () => import('./pages/settings/settings.component').then(m => m.SettingsComponent),
//         canActivate: [RoleGuard],
//         data: { expectedRole: 'ADMIN' }
//       },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // Fallback
  { path: '**', redirectTo: '/login' }
];
