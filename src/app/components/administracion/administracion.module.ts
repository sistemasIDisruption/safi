import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { CommonModule } from '@angular/common';
import { NgxPaginationModule } from 'ngx-pagination';
import { customMatPaginatorInitl } from 'src/app/helpers/helper';

// Rutas
import { AdministracionRoutingModule } from "./administracion-routing.module";
import { RouterModule } from "@angular/router";

// Drag and drop
import { DragDropModule } from '@angular/cdk/drag-drop';

//Material
import { MatSidenavModule } from '@angular/material/sidenav'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatExpansionModule } from '@angular/material/expansion'; 
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input'; 
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTreeModule } from '@angular/material/tree'; 
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio'; 
import { MatSelectModule } from '@angular/material/select'; 
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatRippleModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, NativeDateModule } from "@angular/material/core";
import { MAT_DATE_LOCALE } from '@angular/material/core';

// Servicios
import { ModuloService } from 'src/app/services/modulo.service';
import { PerfilService } from 'src/app/services/perfil.service';
import { SeccionService } from 'src/app/services/seccion.service';
import { PerfilModuloService } from 'src/app/services/perfilModulo.service';
import { UsuarioPerfilService } from '../../services/usuarioPerfil.service';

// Components
import { PerfilComponent } from './perfil/perfil.component';
import { PerfilModalComponent } from './perfil/perfil.modal.component';
import { SeccionComponent } from './seccion/seccion.component';
import { SeccionModalComponent } from './seccion/seccion.modal.component';
import { ModuloModalComponent } from './seccion/modulo.modal.component';
import { UsuarioComponent } from './usuario/usuario.component';
import { UsuarioModalComponent } from './usuario/usuario.modal.component';

@NgModule({ declarations: [
        PerfilComponent,
        PerfilModalComponent,
        SeccionComponent,
        SeccionModalComponent,
        ModuloModalComponent,
        UsuarioComponent,
        UsuarioModalComponent
    ],
    bootstrap: [], imports: [CommonModule,
        AdministracionRoutingModule,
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
        MatTabsModule,
        MatCheckboxModule,
        MatRadioModule,
        MatTreeModule,
        MatSelectModule,
        MatDialogModule,
        MatPaginatorModule,
        MatTableModule,
        MatPaginatorModule,
        MatRippleModule,
        MatDatepickerModule,
        MatNativeDateModule,
        NativeDateModule,
        NgxPaginationModule,
        DragDropModule], providers: [
        PerfilService,
        ModuloService,
        SeccionService,
        ModuloService,
        PerfilModuloService,
        UsuarioPerfilService,
        { provide: MAT_DATE_LOCALE, useValue: 'es-MX' },
        { provide: MatPaginatorIntl, useValue: customMatPaginatorInitl() },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class AdministracionModule {}