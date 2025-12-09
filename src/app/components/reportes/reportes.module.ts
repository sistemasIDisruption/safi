import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { CommonModule, CurrencyPipe, DecimalPipe, registerLocaleData } from '@angular/common';
import { NgxPaginationModule } from 'ngx-pagination';
import localeMx from '@angular/common/locales/es-MX'
registerLocaleData(localeMx);

// Rutas
import { ReportesRoutingModule } from "./reportes-routing.module";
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
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatRippleModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, NativeDateModule } from "@angular/material/core";

// Servicios
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { Ws_ReportesService } from 'src/app/services/SOAP/ws_reportes.service';
import { Rpt_GeneradoService } from 'src/app/services/RPT/rpt_generado.service';

// Components
import { SituacionDeCarteraComponent } from "./situacion-de-cartera/situacion-de-cartera";
import { SaldosAlCierreComponent } from './saldos-al-cierre/saldos-al-cierre';
import { SaldosAlCierreDeAcreditadoComponent } from './saldos-al-cierre-de-acreditado/saldos-al-cierre-de-acreditado';

@NgModule({ declarations: [
        SituacionDeCarteraComponent,
        SaldosAlCierreComponent,
        SaldosAlCierreDeAcreditadoComponent
    ],
    bootstrap: [], imports: [CommonModule,
        ReportesRoutingModule,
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
        CurrencyPipe,
        DecimalPipe,
        Ws_CatalogosService,
        Ws_ReportesService,
        Rpt_GeneradoService,
        { provide: LOCALE_ID, useValue: 'es-MX' },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class ReportesModule {}