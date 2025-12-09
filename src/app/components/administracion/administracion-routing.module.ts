import { NgModule } from '@angular/core';
import { RouterModule, Routes } from "@angular/router";
import { PerfilComponent } from './perfil/perfil.component';
import { SeccionComponent } from './seccion/seccion.component';
import { UsuarioComponent } from './usuario/usuario.component';

const routes: Routes = [
    { path: 'perfil', component: PerfilComponent},
    { path: 'seccion', component: SeccionComponent},
    { path: 'usuario', component: UsuarioComponent},
]

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
})
export class AdministracionRoutingModule {}