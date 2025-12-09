import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { RegistroDeFinanciamientoComponent } from "./registro-de-financiamiento/registro-de-financiamiento.component";
import { RegistrosDeAcreditanteComponent } from "./registros-de-acreditante/registros-de-acreditante.component";

const routes: Routes = [
    { path: 'registro-de-financiamientos', component: RegistroDeFinanciamientoComponent },
    { path: 'registros-de-acreditantes', component: RegistrosDeAcreditanteComponent }
]

@NgModule({
    imports: [RouterModule.forChild((routes))],
    exports: [RouterModule]
})
export class FinanciamientosRoutingModule {}