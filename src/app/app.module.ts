import { NgDompurifySanitizer } from "@tinkoff/ng-dompurify";
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { BnNgIdleService } from 'bn-ng-idle'; 

//Taiga UI
import { TuiRootModule, TuiDialogModule, TuiAlertModule, TUI_SANITIZER } from "@taiga-ui/core";
import { TuiCarouselModule, TuiPaginationModule } from "@taiga-ui/kit";

//Material
import { MatSidenavModule } from '@angular/material/sidenav'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatInputModule } from '@angular/material/input'; 
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatExpansionModule } from '@angular/material/expansion'; 
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';

// Rutas
import { AppRoutingModule } from './app-routing.module';
import { RouterModule } from '@angular/router';
import { ReportesModule } from './components/reportes/reportes.module';
import { AnexosModule } from './components/anexos/anexos.module';
import { AdministracionModule } from './components/administracion/administracion.module';
import { FinanciamientosModule } from './components/financiamientos/financiamientos.module';
import { ConsultasModule } from './components/consultas/consultas.module';

// Servicios
import { UsuarioService } from './services/usuario.service';
import { LoginService } from './services/login.service';
import { EmpresaService } from './services/empresa.service';

// Components
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { PasswordComponent } from './components/login/password.component';
import { PasswordNuevoComponent } from './components/login/password.nuevo.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CommonModule } from "@angular/common";

@NgModule({ declarations: [
        AppComponent,
        LoginComponent,
        DashboardComponent,
        PasswordComponent,
        PasswordNuevoComponent
    ],
    bootstrap: [AppComponent], imports: [BrowserModule,
        CommonModule,
        AppRoutingModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        MatToolbarModule,
        MatIconModule,
        MatSidenavModule,
        MatListModule,
        MatExpansionModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        BrowserAnimationsModule,
        AdministracionModule,
        ReportesModule,
        AnexosModule,
        FinanciamientosModule,
        ConsultasModule,
        TuiRootModule,
        TuiDialogModule,
        TuiAlertModule,
        TuiCarouselModule,
        TuiPaginationModule], providers: [
        EmpresaService,
        UsuarioService,
        LoginService,
        BnNgIdleService,
        { provide: TUI_SANITIZER, useClass: NgDompurifySanitizer },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class AppModule { }
