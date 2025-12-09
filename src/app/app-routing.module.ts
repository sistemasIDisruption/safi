import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PasswordComponent } from './components/login/password.component';
import { PasswordNuevoComponent } from './components/login/password.nuevo.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'password', component: PasswordComponent },
  { path: 'password-nuevo/:token', component: PasswordNuevoComponent },
  { path: 'dashboard', component : DashboardComponent,
    children: [
      { 
        path: 'administracion',
        loadChildren: () => import('./components/administracion/administracion.module').then(m => m.AdministracionModule)
      },
      { 
        path: 'reportes',
        loadChildren: () => import('./components/reportes/reportes.module').then(m => m.ReportesModule)
      },
      { 
        path: 'anexos',
        loadChildren: () => import('./components/anexos/anexos.module').then(m => m.AnexosModule)
      },
      { 
        path: 'financiamientos',
        loadChildren: () => import('./components/financiamientos/financiamientos.module').then(m => m.FinanciamientosModule)
      },
      { 
        path: 'consultas',
        loadChildren: () => import('./components/consultas/consultas.module').then(m => m.ConsultasModule)
      },
    ]  
  },
  { path: '**', pathMatch: 'full', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true, enableTracing: false })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
