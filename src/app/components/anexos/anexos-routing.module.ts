import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AnexoGComponent } from "./anexo-g/anexo-g.component";
import { AnexoCComponent } from "./anexo-c/anexo-c.component";

const routes: Routes = [
    { path: 'anexo-g', component: AnexoGComponent },
    { path: 'anexo-c', component: AnexoCComponent }
]

@NgModule({
    imports: [RouterModule.forChild((routes))],
    exports: [RouterModule]
})
export class AnexosRoutingModule {}