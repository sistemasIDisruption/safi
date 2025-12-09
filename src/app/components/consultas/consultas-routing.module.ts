import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ExpedientesLegalesComponent } from "./expedientes-legales/expedientes-legales.component";
import { SuplementosComponent } from "./suplementos/suplementos.component";
import { ResumenDelPortafolioComponent } from "./resumen-del-portafolio/resumen-del-portafolio.component";
import { ReportesTrimestralesComponent } from "./reportes-trimestrales/reportes-trimestrales.component";
import { DeudaInversionistasComponent } from "./deuda-inversionistas/deuda-inversionistas.component";
import { InversionesDelFondoComponent } from "./inversiones-del-fondo/inversiones-del-fondo.component";
import { RegistrodeAcreditantesComponent } from "./registro-de-acreditantes/registro-de-acreditantes.component";
import { RegistrodeSuplementosComponent } from "./registro-de-suplementos/registro-de-suplementos.component";
import { EstadosDeCuentaComponent } from "./estados-de-cuenta/estados-de-cuenta.component";

const routes: Routes = [
    { path: 'expedientes-legales', component: ExpedientesLegalesComponent },
    { path: 'suplementos', component: SuplementosComponent },
    { path: 'resumen-del-portafolio', component: ResumenDelPortafolioComponent },
    { path: 'reportes-trimestrales', component: ReportesTrimestralesComponent },
    { path: 'deuda-inversionistas', component: DeudaInversionistasComponent },
    { path: 'inversiones-del-fondo', component: InversionesDelFondoComponent },
    { path: 'registro-de-acreditantes', component: RegistrodeAcreditantesComponent },
    { path: 'registro-de-suplementos', component: RegistrodeSuplementosComponent },
    { path: 'estados-de-cuenta', component: EstadosDeCuentaComponent },
]

@NgModule({
    imports: [RouterModule.forChild((routes))],
    exports: [RouterModule]
})
export class ConsultasRoutingModule {}