import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Helper } from "src/app/helpers/helper";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";
import { EstadosDeCuentaModalComponent } from "./estados-de-cuenta.modal.component";

@Component({
    selector: 'app-estados-de-cuenta',
    templateUrl:  './estados-de-cuenta.component.html',
    styleUrls: ['./estados-de-cuenta.component.scss']
})
export class EstadosDeCuentaComponent implements OnInit{

    vUsuario$: IUsuario;
    
    listAnio: any[] = [];
    listMes: any[] = [];

    vAnio: string = '0';
    vMes: string = '0';

    constructor(private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.listAnio = Helper.cargaListaAnio(true);
        this.listMes = Helper.cargaListaMes(true, 0);
    }

    ngOnInit(): void {
        
    }

    abrirModal(){
        
        if (this.vAnio === '0') {
            Swal.fire('Seleccione un año', '', 'warning');
            return;
        }

        if (this.vMes === '0') {
            Swal.fire('Seleccione un mes', '', 'warning');
            return;
        }

        const dialogRef = this._dialog.open(EstadosDeCuentaModalComponent, {
            data: {anio: this.vAnio, mes: this.vMes, usuario: this.vUsuario$},
            width: '80%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }

    seleccionaAnio(event: any){        
        if(event.value == "0"){
            this.listMes = Helper.cargaListaMes(true, 0);
        } 
        else {
            this.listMes = Helper.cargaListaMes(true, Number(event.value));
        }

        this.vMes = "0";
    }
}