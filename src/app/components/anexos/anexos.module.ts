import { LOCALE_ID, NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { CommonModule, CurrencyPipe, DecimalPipe } from "@angular/common";
import { customMatPaginatorInitl } from "src/app/helpers/helper";

// Rutas
import { AnexosRoutingModule } from "./anexos-routing.module";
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

// Components
import { AnexoGComponent } from "./anexo-g/anexo-g.component";
import { AnexoCComponent } from "./anexo-c/anexo-c.component";
import { PhpAnexoService } from "src/app/services/PHP/anexo.service";

@NgModule({ declarations: [
        AnexoGComponent,
        AnexoCComponent
    ],
    bootstrap: [], imports: [CommonModule,
        AnexosRoutingModule,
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
        MatAutocompleteModule], providers: [
        CurrencyPipe,
        DecimalPipe,
        PhpAnexoService,
        { provide: LOCALE_ID, useValue: 'es-MX' },
        { provide: MatPaginatorIntl, useValue: customMatPaginatorInitl() },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class AnexosModule {}