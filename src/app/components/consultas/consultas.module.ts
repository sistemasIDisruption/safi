import { CUSTOM_ELEMENTS_SCHEMA, LOCALE_ID, NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { CommonModule, CurrencyPipe, DecimalPipe, AsyncPipe } from "@angular/common";
import { customMatPaginatorInitl } from "src/app/helpers/helper";

// Rutas
import { RouterModule } from "@angular/router";
import { ConsultasRoutingModule } from "./consultas-routing.module";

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
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatRippleModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, NativeDateModule } from "@angular/material/core";
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { NgxChartsModule } from "@swimlane/ngx-charts";

// Servicios
import { CatalogoService } from "src/app/services/catalogo.service";
import { RegistroDeAcreditantesService } from "src/app/services/registroDeAcreditantes.service";
import { ExpendienteService } from "src/app/services/expediente.service";
import { ReporteTrimestralService } from "src/app/services/reporteTrimestral.service";

// Components
import { ExpedientesLegalesComponent } from "./expedientes-legales/expedientes-legales.component";
import { SuplementosComponent } from "./suplementos/suplementos.component";
import { ExpedientesLegalesModalComponent } from "./expedientes-legales/expedientes-legales.modal.component";
import { ResumenDelPortafolioComponent } from "./resumen-del-portafolio/resumen-del-portafolio.component";
import { ReportesTrimestralesComponent } from "./reportes-trimestrales/reportes-trimestrales.component";
import { ReportesTrimestralesModalComponent } from "./reportes-trimestrales/reportes-trimestrales.modal.component";
import { DeudaInversionistasComponent } from "./deuda-inversionistas/deuda-inversionistas.component";
import { InversionesDelFondoComponent } from "./inversiones-del-fondo/inversiones-del-fondo.component";
import { RegistrodeAcreditantesComponent } from "./registro-de-acreditantes/registro-de-acreditantes.component";
import { DeudaInversionistasModalComponent } from "./deuda-inversionistas/deuda-inversionistas.modal.component";
import { BrowserModule } from "@angular/platform-browser";
import { PdfViewerModule } from "ng2-pdf-viewer";
import { VisorPDFComponent } from "../visorPDF/visorPDF.component";
import { RegistrodeSuplementosComponent } from "./registro-de-suplementos/registro-de-suplementos.component";
import { RegistroDeSuplementosService } from "src/app/services/registroDeSuplementos.service";
import { Ws_ReportesDatalatam1Service } from "src/app/services/SOAP/ws_reportes_datalatam1.service";
import { ModalAcreditantesComponent } from "../modalAcreditantes/modalAcreditantes.component";
import { EstadosDeCuentaComponent } from "./estados-de-cuenta/estados-de-cuenta.component";
import { EstadosDeCuentaModalComponent } from "./estados-de-cuenta/estados-de-cuenta.modal.component";
import { EstadosDeCuentaService } from "src/app/services/estadosDeCuenta.service";
import { CurrencyFormatterDirective } from "src/app/directive/currency-formatter.directive";
import { InversionesDelFondoModalComponent } from "./inversiones-del-fondo/inversiones-del-fondo.modal.component";

@NgModule({ 
    declarations: [
        ExpedientesLegalesComponent,
        ExpedientesLegalesModalComponent,
        SuplementosComponent,
        ResumenDelPortafolioComponent,
        ReportesTrimestralesComponent,
        ReportesTrimestralesModalComponent,
        DeudaInversionistasComponent,
        DeudaInversionistasModalComponent,
        InversionesDelFondoComponent,
        InversionesDelFondoModalComponent,
        RegistrodeAcreditantesComponent,
        VisorPDFComponent,
        RegistrodeSuplementosComponent,
        ModalAcreditantesComponent,
        EstadosDeCuentaComponent,
        EstadosDeCuentaModalComponent,
        CurrencyFormatterDirective
    ],
    bootstrap: [], 
    imports: [
        CommonModule,
        ConsultasRoutingModule,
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
        AsyncPipe,
        NgxChartsModule,
        PdfViewerModule,
        FormsModule,
    ], 
    schemas: [
        CUSTOM_ELEMENTS_SCHEMA
    ],
    providers: [
        CurrencyPipe,
        DecimalPipe,
        CatalogoService,
        ExpendienteService,
        ReporteTrimestralService,
        RegistroDeAcreditantesService,
        RegistroDeSuplementosService,
        Ws_ReportesDatalatam1Service,
        EstadosDeCuentaService,
        { provide: LOCALE_ID, useValue: 'es-MX' },
        { provide: MatPaginatorIntl, useValue: customMatPaginatorInitl() },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class ConsultasModule {}