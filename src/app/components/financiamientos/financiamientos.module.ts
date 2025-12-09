import { LOCALE_ID, NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { CommonModule, CurrencyPipe, DecimalPipe, AsyncPipe } from "@angular/common";
import { customMatPaginatorInitl } from "src/app/helpers/helper";

// Rutas
import { FinanciamientosRoutingModule } from "./financiamientos-routing.module";
import { RouterModule } from "@angular/router";

// Material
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
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MAT_DATE_LOCALE } from '@angular/material/core';

// Servicios
import { AcreditanteService } from "src/app/services/acreditante.service";
import { PaisService } from "src/app/services/pais.service";
import { CatalogoService } from "src/app/services/catalogo.service";
import { FinanciamientoService } from "src/app/services/financiamiento.service";

// Components
import { RegistroDeFinanciamientoComponent } from "./registro-de-financiamiento/registro-de-financiamiento.component";
import { RegistrosDeAcreditanteComponent } from "./registros-de-acreditante/registros-de-acreditante.component";
import { RegistrosDeAcreditanteModalComponent } from "./registros-de-acreditante/registros-de-acreditante.modal.component";
import { RegistroDeFinanciamientoModalComponent } from "./registro-de-financiamiento/registro-de-financiamiento.modal.component";

@NgModule({ declarations: [
        RegistroDeFinanciamientoComponent,
        RegistroDeFinanciamientoModalComponent,
        RegistrosDeAcreditanteComponent,
        RegistrosDeAcreditanteModalComponent
    ],
    bootstrap: [], imports: [CommonModule,
        FinanciamientosRoutingModule,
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
        MatAutocompleteModule,
        AsyncPipe], providers: [
        CurrencyPipe,
        DecimalPipe,
        AcreditanteService,
        PaisService,
        CatalogoService,
        FinanciamientoService,
        { provide: LOCALE_ID, useValue: 'es-MX' },
        { provide: MatPaginatorIntl, useValue: customMatPaginatorInitl() },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class FinanciamientosModule {}