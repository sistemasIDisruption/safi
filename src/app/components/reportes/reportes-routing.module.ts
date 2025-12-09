import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SituacionDeCarteraComponent } from './situacion-de-cartera/situacion-de-cartera';
import { SaldosAlCierreComponent } from './saldos-al-cierre/saldos-al-cierre';
import { SaldosAlCierreDeAcreditadoComponent } from './saldos-al-cierre-de-acreditado/saldos-al-cierre-de-acreditado';

const routes: Routes = [
    { path: 'situacion-de-cartera', component: SituacionDeCarteraComponent },
    { path: 'saldos-al-cierre', component: SaldosAlCierreComponent },
    { path: 'saldos-al-cierre-de-acreditado', component: SaldosAlCierreDeAcreditadoComponent },
]

@NgModule({
    imports: [RouterModule.forChild((routes))],
    exports: [RouterModule]
})
export class ReportesRoutingModule {}