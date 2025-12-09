import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Helper } from "src/app/helpers/helper";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { UsuarioService } from "src/app/services/usuario.service";
import Swal from "sweetalert2";
import { ReportesTrimestralesModalComponent } from "./reportes-trimestrales.modal.component";

@Component({
    selector: 'app-reportes-trimestrales',
    templateUrl:  './reportes-trimestrales.component.html',
    styleUrls: ['./reportes-trimestrales.component.scss']
})
export class ReportesTrimestralesComponent implements OnInit{

    vUsuario$: IUsuario;
    
    listAnio: any[] = [];
    listTrimestre: any[] = [];

    vAnio: string = '0';
    vTrimestre: string = '0';

    constructor(private _usuarioService: UsuarioService,
                private _dialog: MatDialog){

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.listAnio = Helper.cargaListaAnio(true);
        this.listTrimestre = Helper.cargaListaTrimestre(true, 0);
    }

    ngOnInit(): void {
        
    }

    abrirModal(){
        
        if (this.vAnio === '0') {
            Swal.fire('Seleccione un año', '', 'warning');
            return;
        }

        if (this.vTrimestre === '0') {
            Swal.fire('Seleccione un trimestre', '', 'warning');
            return;
        }

        const dialogRef = this._dialog.open(ReportesTrimestralesModalComponent, {
            data: {anio: this.vAnio, trimestre: this.vTrimestre, usuario: this.vUsuario$},
            width: '80%'
        })
        .afterClosed().subscribe((result: boolean) => {
            dialogRef.unsubscribe();
        });
    }

    seleccionaAnio(event: any){        
        if(event.value == "0"){
            this.listTrimestre = Helper.cargaListaTrimestre(true, 0);
        } 
        else {
            this.listTrimestre = Helper.cargaListaTrimestre(true, Number(event.value));
        }

        this.vTrimestre = "0";
    }
}