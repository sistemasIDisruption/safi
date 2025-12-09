import { Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { MAT_DATE_FORMATS } from "@angular/material/core";
import { Helper } from "src/app/helpers/helper";
import { IAsesor } from "src/app/interfaces/SOAP/asesor.interface";
import { IDiasMora } from "src/app/interfaces/SOAP/diasMora.interface";
import { IRegion } from "src/app/interfaces/SOAP/region.interface";
import { ISucursal } from "src/app/interfaces/SOAP/sucursal.interface";
import { ITipoProducto } from "src/app/interfaces/SOAP/tipoProducto.interface";
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { Ws_ReportesService } from "src/app/services/SOAP/ws_reportes.service";
import Swal from "sweetalert2";
import * as Excel from 'exceljs';
import * as FileSaver from "file-saver";
import { Rpt_GeneradoService } from "src/app/services/RPT/rpt_generado.service";

export const APP_DATE_FORMATS =
{
    parse: {
        dateInput: { month: 'short', year: 'numeric', day: 'numeric' },
    },
    display: {
        dateInput: { month: 'short', year: 'numeric', day: 'numeric' },
        monthYearLabel: { year: 'numeric' }
    }
};

interface INivel {
    codigo: string;
    nombre: string;
    bloqueo: boolean;
}

interface IReporte {
    TIPOPROD: string,
    COD_REGIONAL: string,
    REGIONAL: string,
    COD_SUCURSAL: string,
    SUCURSAL: string,
    COD_COORD: string,
    COORDINADOR: string,
    COD_ASESOR: string,
    OF_CREDITO: string,
    COD_GRUPO: string,
    GRUPO: string,
    CICLO: string,
    INICIO: any,
    FEC_FIN: any,
    TASA: number,
    CANT_ENTRE: number,
    TOTAL_PAGAR: number,
    SALDO_CAP: number,
    SALDO_TOTAL: number,
    PARCIALIDAD: number,
    PERIO_TRANS: number,
    FEC_ULT_PAGO: any,
    MONTO_ULT_PAGO: number,
    MORA_CAP: number,
    MORA_TOTAL: number,
    DIAS_MORA: number,
    SALDO_GL: number,
    NUM_INTEG: number,
    TIPO_CART: string,
    CODIGO_DESPACHO: string,
    NOMBRE_DESPACHO: string,
}

@Component({
    selector: 'app-situacion-de-cartera',
    templateUrl: './situacion-de-cartera.html',
    styleUrls: ['./situacion-de-cartera.scss'],
    providers: [ {
        provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS
    }]
})
export class SituacionDeCarteraComponent implements OnInit {

    vUsuario: string = 'ADMIN';
    //vUsuario: string = 'GOMH';
    //vUsuario: string = 'SDMA';
    //vUsuario: string = 'CHEF';
    vPuesto: string = 'D';
    //vPuesto: string = 'A';
    //vPuesto: string = 'C';

    vBloqueaRegion: boolean = true;
    vBloqueaSucursal: boolean = true;
    vBloqueaAsesor: boolean = true;

    listTipoProducto: ITipoProducto[] = [];
    codigoTipoProducto: string = "0";

    listDiasMora: IDiasMora[] = [];
    codigoDiasMora: string = "0";

    listRegion: IRegion[] = [];
    codigoRegion: string = "000";

    listSucursalBusqueda : ISucursal[] = [];
    listSucursal: ISucursal[] = [];
    codigoSucursal: string = "000";

    listAsesor: IAsesor[] = [];
    codigoAsesor: string = "000000";

    vVigente: boolean = true;
    vVencida: boolean = true;
    vReestructurada: boolean = true;

    listaNivel : INivel[] = [];
    codigoNivel: string = '0';

    vInicio: Date;
    vReporte: IReporte;
    listReporte: IReporte[] = [];

    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _wsCatalogosService: Ws_CatalogosService,
                private _wsReportesService: Ws_ReportesService,
                private _rptGenerado: Rpt_GeneradoService){

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this.cargaDiasMora();
        this.cargaNivel();

        const today = new Date();
        this.vInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.vReporte = this.inicializaReporte();

        //this.cargaCriterios();
        Swal.close();

    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    bloqueaNivel(bloqueo:boolean){
        this.listaNivel[0].bloqueo = bloqueo;
        this.listaNivel[1].bloqueo = bloqueo;
        this.listaNivel[2].bloqueo = bloqueo;
    }

    async cargaCriterios(){
        this.listTipoProducto = [];
        this.listRegion = [];
        this.listSucursal = [];
        this.listSucursalBusqueda = [];
        this.listAsesor = [];

        let tipo: number = 11;
        let parametros: string[] = [];
        parametros[0] = '';
        parametros[1] = '';
        parametros[2] = '';

        // Se obtienen los tipos de producto
        await this._wsCatalogosService.catalogoGeneral(tipo, parametros).subscribe( resultado => {
            if(resultado != "") {

                let table = resultado['NewDataSet'];
                if(table != ""){
                    let array: [] = table['Table'];

                    this.listTipoProducto.push({ empresa: '',  codigo: '0',  nombre: '--Todos--'});
                    array.forEach(element => { this.listTipoProducto.push({ empresa: element['CDGEM'][0],  codigo: element['CODIGO'][0],  nombre: element['NOMBRE'][0]}) });
                    this.codigoTipoProducto = '0';

                    tipo = 1;
                    let parametros: string[] = [];
                    parametros[0] = this.vUsuario;
                    // Se obtienen las regiones asignadas al usuario
                    this._wsCatalogosService.catalogoUsuario(tipo, parametros).subscribe( resultado => {
                        if(resultado != ""){
                            let table = resultado['NewDataSet'];

                            if(table != ""){
                                let array: [] = table['Table'];

                                this.listRegion.push({ empresa: '',  codigo: '000',  nombre: '--Todas--', cdgpe: ''});
                                this.codigoRegion = '000';

                                array.forEach(element => { this.listRegion.push({
                                    empresa: element['CDGEM'][0],
                                    codigo: element['CODIGO'][0],
                                    nombre: element['NOMBRE'][0],
                                    //cdgpe: element['CDGPE'][0],
                                    cdgpe: '',
                                }) });

                                if(this.listRegion.length == 2){
                                    this.codigoRegion = this.listRegion[1].codigo;
                                    this.vBloqueaRegion = false;
                                }

                                tipo = 2;
                                let parametros: string[] = [];
                                parametros[0] = this.vUsuario;
                                // Se obtienen las sucursales asignadas al usuario
                                this._wsCatalogosService.catalogoUsuario(tipo, parametros).subscribe( resultado => {
                                    if(resultado != ""){
                                        let table = resultado['NewDataSet'];

                                        if(table != ""){
                                            let array: [] = table['Table'];

                                            this.listSucursal.push({ empresa: '',  codigo: '000',  nombre: '--Todas--', cdgpe: '', cdgrg: ''});
                                            this.codigoSucursal = '000';

                                            array.forEach(element => { this.listSucursalBusqueda.push({
                                                empresa: element['CDGEM'][0],
                                                codigo: element['CODIGO'][0],
                                                nombre: element['NOMBRE'][0],
                                                cdgpe: element['CDGPE'][0],
                                                cdgrg: element['CDGRG'][0],
                                            }) });

                                            if(this.listSucursalBusqueda.length == 1){
                                                this.listSucursal.push(this.listSucursalBusqueda[0]);
                                                this.codigoSucursal = this.listSucursalBusqueda[0].codigo;
                                                this.vBloqueaSucursal = false;

                                                this.codigoRegion = this.listSucursalBusqueda[0].cdgrg;
                                                this.vBloqueaRegion = false;

                                                this.listaNivel[0].bloqueo = false;

                                                let parametros: string[] = [];
                                                if(this.vPuesto == 'C'){
                                                    tipo = 23;
                                                    parametros[0] = this.vUsuario;
                                                } else {
                                                    tipo = 24;
                                                    parametros[0] = this.codigoSucursal;
                                                }

                                                // 23 - Obtiene la información de los asesores segun el coordinador asginado
                                                // 24 - Obtiene la información de los asesores asignados a una sucursal
                                                this._wsCatalogosService.catalogoGeneral(tipo, parametros).subscribe( resultado => {
                                                    if(resultado != ""){
                                                        let table = resultado['NewDataSet'];

                                                        if(table != ""){
                                                            let array: [] = table['Table'];

                                                            this.listAsesor.push({ nombrec: '-Todos--',  nombre1: '',  nombre2: '-', primape: '', segape: '', codigo: '000000'});
                                                            this.codigoAsesor = '000000';

                                                            array.forEach(element => { this.listAsesor.push({
                                                                nombrec: element['NOMBREC'][0],
                                                                nombre1: '',
                                                                nombre2: '',
                                                                primape: '',
                                                                segape: '',
                                                                codigo: element['CODIGO'][0] }) });

                                                            if(this.listAsesor.length == 1){
                                                                this.codigoAsesor = this.listAsesor[1].codigo;
                                                                this.vBloqueaAsesor = false;
                                                                this.listaNivel[0].bloqueo = false;
                                                                this.listaNivel[1].bloqueo = false;
                                                            } else if(this.vPuesto == "A") {
                                                                this.codigoAsesor = this.vUsuario;
                                                                this.vBloqueaAsesor = false;
                                                                this.listaNivel[0].bloqueo = false;
                                                                this.listaNivel[1].bloqueo = false;
                                                            }

                                                            Swal.close();
                                                        } else {
                                                            this.codigoAsesor = '';
                                                            Swal.fire('', 'No se encontro información de asesores relacionados al usuario', 'warning');
                                                        }

                                                    } else {
                                                        this.codigoAsesor = '';
                                                        Swal.fire('', 'No se encontro información de asesores relacionados al usuario', 'warning');
                                                    }
                                                });
                                            } else { // si la sucursal busqueda es mayor a 1, se asigna el valor de todos los aesores
                                                this.listAsesor.push({ nombrec: '-Todos--',  nombre1: '',  nombre2: '-', primape: '', segape: '', codigo: '000000'});
                                                this.codigoAsesor = '000000';
                                                Swal.close();
                                            }
                                        } else {
                                            this.codigoSucursal = '';
                                            Swal.fire('', 'No se encontro información de sucursales relacionadas al usuario', 'warning');
                                        }
                                    } else {
                                        this.codigoSucursal = '';
                                        Swal.fire('', 'No se encontro información de sucursales relacionadas al usuario', 'warning');
                                    }
                                });
                            } else {
                                this.codigoRegion = '';
                                Swal.fire('', 'No se encontro información de regiones relacionadas al usuario', 'warning');
                            }
                        } else {
                            this.codigoRegion = '';
                            Swal.fire('', 'No se encontro información de regiones relacionadas al usuario', 'warning');
                        }
                    });
                } else {
                    this.codigoTipoProducto = "";
                    Swal.fire('', 'No se encontro información referente a los tipos de producto', 'warning');
                }
            } else {
                this.codigoTipoProducto = "";
                Swal.fire('', 'No se encontro información referente a los tipos de producto', 'warning');
            }
        });
    }

    async cargaDiasMora(){
        this.listDiasMora = [];

        this.listDiasMora.push({ empresa: '', codigo: '0', nombre: '--Todos--' });
        this.listDiasMora.push({ empresa: '', codigo: '1', nombre: 'Menor o Igual a 60 días' });
        this.listDiasMora.push({ empresa: '', codigo: '2', nombre: 'Menor o Igual a 120 días' });
        this.listDiasMora.push({ empresa: '', codigo: '3', nombre: 'Menor o Igual a 180 días' });

        this.codigoDiasMora = '0';
    }

    async cargaNivel(){
        this.listaNivel = [];

        this.listaNivel.push({codigo: '0', nombre: 'Región', bloqueo: true});
        this.listaNivel.push({codigo: '1', nombre: 'Sucursal', bloqueo: true});
        this.listaNivel.push({codigo: '2', nombre: 'Asesor', bloqueo: true});

        this.codigoNivel = '2';
    }

    descargar(){
        if(this.valida()){
            this.listReporte = [];
            let fecha: string = this.vInicio.getDate().toString().padStart(2, "0") + '/' + (this.vInicio.getMonth() + 1).toString().padStart(2, "0") + '/' + this.vInicio.getFullYear();

            let cartVigente: number = 0;
            if(this.vVigente) cartVigente = 1;

            let cartVencida: number = 0;
            if(this.vVencida) cartVencida = 1;

            let cartReestructurada: number = 0;
            if(this.vReestructurada) cartReestructurada = 1;

            let cartCastigada: number = 0;

            let nomUsuario: string = 'HUGO GONZALEZ MORA';

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();
            this._wsReportesService.getRepMora(fecha, this.codigoNivel, cartVigente.toString(), cartVencida.toString(), cartReestructurada.toString()
                , this.vUsuario, nomUsuario, this.codigoRegion, this.codigoSucursal, this.codigoAsesor,
                this.codigoTipoProducto, this.codigoDiasMora).subscribe ( resultado => {

                if(resultado != "") {

                    let table = resultado['NewDataSet'];

                    if(table != ""){
                        let array: [] = table['dtMora'];

                        array.forEach(element => {
                            let informacion: IReporte = this.inicializaReporte();

                            //informacion.TIPOPROD = element['TIPOPROD'] != undefined? element['TIPOPROD'][0]: '';
                            informacion.COD_REGIONAL = element['COD_REGIONAL'] != undefined? element['COD_REGIONAL'][0]: '';
                            informacion.REGIONAL = element['REGIONAL'] != undefined? element['REGIONAL'][0]: '';
                            informacion.COD_SUCURSAL = element['COD_SUCURSAL'] != undefined? element['COD_SUCURSAL'][0]: '';
                            informacion.SUCURSAL = element['SUCURSAL'] != undefined? element['SUCURSAL'][0]: '';
                            //informacion.COD_COORD = element['COD_COORD'] != undefined? element['COD_COORD'][0]: '';
                            //informacion.COORDINADOR = element['COORDINADOR'] != undefined? element['COORDINADOR'][0]: '';
                            informacion.COD_ASESOR = element['COD_ASESOR'] != undefined? element['COD_ASESOR'][0]: '';
                            informacion.OF_CREDITO = element['OF_CREDITO'] != undefined? element['OF_CREDITO'][0]: '';
                            informacion.COD_GRUPO = element['COD_GRUPO'] != undefined? element['COD_GRUPO'][0]: '';
                            informacion.GRUPO = element['GRUPO'] != undefined? element['GRUPO'][0]: '';
                            informacion.CICLO = element['CICLO'] != undefined? element['CICLO'][0]: '';

                            let valor = element['INICIO'] != undefined? element['INICIO'][0]  : '';
                            if(valor != '')
                                informacion.INICIO = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)), Number(valor.substring(0,2)));
                            else
                                informacion.INICIO = '';

                            // valor = element['FEC_FIN'] != undefined? element['FEC_FIN'][0]  : '';
                            // if(valor != '')
                            //     informacion.FEC_FIN = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)), Number(valor.substring(0,2)));
                            // else
                            //     informacion.FEC_FIN = '';

                            informacion.TASA = element['TASA'] != undefined? Number(element['TASA'][0]): 0;
                            informacion.CANT_ENTRE = element['CANT_ENTRE'] != undefined? Number(element['CANT_ENTRE'][0]): 0;
                            informacion.TOTAL_PAGAR = element['TOTAL_PAGAR'] != undefined? Number(element['TOTAL_PAGAR'][0]): 0;
                            informacion.SALDO_CAP = element['SALDO_CAP'] != undefined? Number(element['SALDO_CAP'][0]): 0;
                            informacion.SALDO_TOTAL = element['SALDO_TOTAL'] != undefined? Number(element['SALDO_TOTAL'][0]): 0;
                            informacion.PARCIALIDAD = element['PARCIALIDAD'] != undefined? Number(element['PARCIALIDAD'][0]): 0;
                            informacion.PERIO_TRANS = element['PERIO_TRANS'] != undefined? Number(element['PERIO_TRANS'][0]): 0;

                            // valor = element['FEC_ULT_PAGO'] != undefined? element['FEC_ULT_PAGO'][0]  : '';
                            // if(valor != '')
                            //     informacion.FEC_ULT_PAGO = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)), Number(valor.substring(0,2)));
                            // else
                            //     informacion.FEC_ULT_PAGO = '';

                            informacion.MONTO_ULT_PAGO = element['MONTO_ULT_PAGO'] != undefined? Number(element['MONTO_ULT_PAGO'][0]): 0;
                            informacion.MORA_CAP = element['MORA_CAP'] != undefined? Number(element['MORA_CAP'][0]): 0;
                            informacion.MORA_TOTAL = element['MORA_TOTAL'] != undefined? Number(element['MORA_TOTAL'][0]): 0;
                            informacion.DIAS_MORA = element['DIAS_MORA'] != undefined? Number(element['DIAS_MORA'][0]): 0;
                            informacion.SALDO_GL = element['SALDO_GL'] != undefined? Number(element['SALDO_GL'][0]): 0;
                            informacion.NUM_INTEG = element['NUM_INTEG'] != undefined? Number(element['NUM_INTEG'][0]): 0;
                            // informacion.TIPO_CART = element['TIPO_CART'] != undefined? element['TIPO_CART'][0]: '';
                            // informacion.CODIGO_DESPACHO = element['CODIGO_DESPACHO'] != undefined? element['CODIGO_DESPACHO'][0]: '';
                            // informacion.NOMBRE_DESPACHO = element['NOMBRE_DESPACHO'] != undefined? element['NOMBRE_DESPACHO'][0]: '';

                            this.listReporte.push(informacion);
                        });

                        if(this.listReporte.length > 0)
                        {
                            const title = 'Situación de cartera al ' + fecha;
                            // const header = ['TIPO PRODUCTO', 'COD REGIONAL', 'REGIONAL', 'COD SUCURSAL', 'SUCURSAL', 'COD COORDINADOR', 'COORDINADOR',
                            //     'COD ASESOR', 'ASESOR', 'CODIGO', 'NOMBRE', 'CICLO', 'INICIO', 'FIN', 'TASA', 'CANT ENTREGADA', 'INTERES',
                            //     'SALDO CAPITAL', 'SALDO TOTAL', 'PARCIALIDAD', 'PERIODOS', 'FEC ULT PAGO', 'MONTO ULT PAGO', 'MORA CAPITAL', 'MORA TOTAL',
                            //     'DIAS MORA', 'SALDO_GARANTIA', 'INTEGRANTES', 'TIPO CARTERA', 'CODIGO DESPACHO', 'NOMBRE DESPACHO',];

                            const header = ['COD REGIONAL', 'REGIONAL', 'COD SUCURSAL', 'SUCURSAL', 'COD ASESOR', 'ASESOR', 'CODIGO',
                                'NOMBRE', 'CICLO', 'INICIO', 'TASA', 'CANT ENTREGADA', 'INTERES', 'SALDO CAPITAL', 'SALDO TOTAL',
                                'PARCIALIDAD', 'PERIODOS', 'MONTO ULT PAGO', 'MORA CAPITAL', 'MORA TOTAL',
                                'DIAS MORA', 'SALDO_GARANTIA', 'INTEGRANTES'];

                            // Create workbook and worksheet
                            const workbook = new Excel.Workbook();
                            const worksheet = workbook.addWorksheet('Reporte');
                            // Add Row and formatting
                            const titleRow = worksheet.addRow([title]);
                            titleRow.font = { name: 'Calibri', family: 4, size: 16, bold: true };

                            // Blank Row
                            worksheet.addRow([]);
                            // Add Header Row
                            const headerRow = worksheet.addRow(header);

                            // Cell Style : Fill and Border
                            headerRow.eachCell((cell) => {
                              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'fff3cd' }, bgColor: { argb: 'fff3cd' } };
                              cell.font = { name: 'Calibri', family: 4, size: 11, bold: true, color: { argb: '#856404' } };
                              cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                              cell.alignment = { vertical: 'middle', horizontal: 'center' };
                            });

                            for (const index of this.listReporte) {
                                const data = worksheet.addRow([
                                    //index.TIPOPROD,
                                    index.COD_REGIONAL, index.REGIONAL, index.COD_SUCURSAL, index.SUCURSAL,
                                    //index.COD_COORD, index.COORDINADOR,
                                    index.COD_ASESOR, index.OF_CREDITO, index.COD_GRUPO, index.GRUPO, index.CICLO, index.INICIO,
                                    //index.FEC_FIN,
                                    index.TASA,
                                    index.CANT_ENTRE, index.TOTAL_PAGAR, index.SALDO_CAP, index.SALDO_TOTAL, index.PARCIALIDAD, index.PERIO_TRANS,
                                    //index.FEC_ULT_PAGO,
                                    index.MONTO_ULT_PAGO, index.MORA_CAP, index.MORA_TOTAL, index.DIAS_MORA, index.SALDO_GL, index.NUM_INTEG
                                    //index.TIPO_CART, index.CODIGO_DESPACHO, index.NOMBRE_DESPACHO
                                ]);

                                data.eachCell((cell) => {
                                  cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                                });
                            }

                            //worksheet.getColumn(1).width = 30; // Tipo producto
                            worksheet.getColumn(1).width = 20; // Codigo region
                            worksheet.getColumn(2).width = 20; // Region
                            worksheet.getColumn(3).width = 20; // Codigo sucursal
                            worksheet.getColumn(4).width = 25; // Sucursal
                            //worksheet.getColumn(6).width = 25; // Codigo coordinador
                            //worksheet.getColumn(7).width = 40; // Coordinador
                            worksheet.getColumn(5).width = 20; // Codigo asesor
                            worksheet.getColumn(6).width = 40; // Asesor
                            worksheet.getColumn(7).width = 15; // Codigo
                            worksheet.getColumn(8).width = 40; // Nombre
                            worksheet.getColumn(9).width = 15; // Ciclo
                            worksheet.getColumn(10).width = 15; // Inicio
                            //worksheet.getColumn(14).width = 15; // Fin
                            worksheet.getColumn(11).width = 15; // Tasa
                            worksheet.getColumn(12).width = 25; // Cantidad entregada
                            worksheet.getColumn(13).width = 20; // Interes
                            worksheet.getColumn(14).width = 20; // Saldo capital
                            worksheet.getColumn(15).width = 20; // Saldo total
                            worksheet.getColumn(16).width = 20; // Parcialidad
                            worksheet.getColumn(17).width = 15; // Periodos
                            //worksheet.getColumn(18).width = 20; // Fecha ultimo pago
                            worksheet.getColumn(18).width = 25; // Monto ultimo pago
                            worksheet.getColumn(19).width = 20; // Mora capital
                            worksheet.getColumn(20).width = 20; // Mora total
                            worksheet.getColumn(21).width = 20; // Dias mora
                            worksheet.getColumn(22).width = 25; // Saldo garantia
                            worksheet.getColumn(23).width = 20; // Integrantes
                            //worksheet.getColumn(29).width = 20; // Tipo cartera
                            // worksheet.getColumn(30).width = 30; // Codigo despacho
                            // worksheet.getColumn(31).width = 40; // Nombre despacho
                            worksheet.addRow([]);

                            // Generate Excel File with given name
                            workbook.xlsx.writeBuffer().then((data) => {
                                const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                                FileSaver.saveAs(blob, 'Situación de cartera al ' + fecha + '.xlsx');
                            });

                            Swal.close();
                            Swal.fire('Descarga completa', '', 'success');
                        } else {
                            Swal.fire('', 'Ocurrio un error al generar el archivo Excel', 'warning');
                        }
                    } else {
                        Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');
                    }
                } else {
                    Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');
                }
            });
        }
    }

    generar(){
      if(this.valida()){

        let fecha: string = this.vInicio.getDate().toString().padStart(2, "0") + '/' + (this.vInicio.getMonth() + 1).toString().padStart(2, "0") + '/' + this.vInicio.getFullYear();

        let cartVigente: number = 0;
        if(this.vVigente) cartVigente = 1;

        let cartVencida: number = 0;
        if(this.vVencida) cartVencida = 1;

        let cartReestructurada: number = 0;
        if(this.vReestructurada) cartReestructurada = 1;

        let nomUsuario: string = 'HUGO GONZALEZ MORA';

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        let urlRpt = this._rptGenerado.getRepMora(1, fecha, this.codigoNivel, cartVigente.toString(), cartVencida.toString(), cartReestructurada.toString()
            , this.vUsuario, nomUsuario, this.codigoRegion, this.codigoSucursal, this.codigoAsesor,
            this.codigoTipoProducto, this.codigoDiasMora);

        window.open(urlRpt, "_blank");
      }
    }

    inicializaReporte(): IReporte{
        this.vReporte = {
            TIPOPROD: '',
            COD_REGIONAL: '',
            REGIONAL: '',
            COD_SUCURSAL: '',
            SUCURSAL: '',
            COD_COORD: '',
            COORDINADOR: '',
            COD_ASESOR: '',
            OF_CREDITO: '',
            COD_GRUPO: '',
            GRUPO: '',
            CICLO: '',
            INICIO: null,
            FEC_FIN: null,
            TASA: 0,
            CANT_ENTRE: 0,
            TOTAL_PAGAR: 0,
            SALDO_CAP: 0,
            SALDO_TOTAL: 0,
            PARCIALIDAD: 0,
            PERIO_TRANS: 0,
            FEC_ULT_PAGO: null,
            MONTO_ULT_PAGO: 0,
            MORA_CAP: 0,
            MORA_TOTAL: 0,
            DIAS_MORA: 0,
            SALDO_GL: 0,
            NUM_INTEG: 0,
            TIPO_CART: '',
            CODIGO_DESPACHO: '',
            NOMBRE_DESPACHO: '',
        }

        return this.vReporte;
    }

    limpiar(){
        this.vVigente = true;
        this.vVencida = true;
        this.vReestructurada = true;

        this.cargaDiasMora();
        this.cargaNivel();

        const today = new Date();
        this.vInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.cargaCriterios();
    }

    seleccionaAsesor(event: any){

        this.bloqueaNivel(true);

        if(event.value != "000000"){
            this.listaNivel[0].bloqueo = false;
            this.listaNivel[1].bloqueo = false;
            this.codigoNivel = '2';
        }
    }

    seleccionaRegion(event: any){
        this.listSucursal = this.listSucursalBusqueda.filter(x => x.cdgrg == event.value);

        this.listSucursal.unshift({ empresa: '',  codigo: '000',  nombre: '--Todas--', cdgpe: '', cdgrg: ''});
        this.codigoSucursal = '000';

        this.listAsesor = [];
        this.listAsesor.push({ nombrec: '--Todos--',  nombre1: '',  nombre2: '', primape: '', segape: '', codigo: '000000'});
        this.codigoAsesor = '000000';

        this.bloqueaNivel(true);
    }

    seleccionaSucursal(event: any){
        this.listAsesor = [];
        this.listAsesor.push({ nombrec: '--Todos--',  nombre1: '',  nombre2: '', primape: '', segape: '', codigo: '000000'});
        this.codigoAsesor = '000000';

        this.bloqueaNivel(true);

        if(event.value != "000"){
            let tipo = 24;
            let parametros: string[] = [];
            parametros[0] = event.value;

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._wsCatalogosService.catalogoGeneral(tipo, parametros).subscribe( resultado => {
                if(resultado != ""){
                    let table = resultado['NewDataSet'];

                    if(table != ""){
                        let array: [] = table['Table'];

                        array.forEach(element => { this.listAsesor.push({
                            nombrec: element['NOMBREC'][0],
                            nombre1: '',
                            nombre2: '',
                            primape: '',
                            segape: '',
                            codigo: element['CODIGO'][0] }) });

                        if(this.listAsesor.length == 1){
                            this.codigoAsesor = this.listAsesor[1].codigo;
                            this.vBloqueaAsesor = false;
                        }

                        Swal.close();
                    } else {
                        this.listAsesor = [];
                        this.codigoAsesor = '';
                        Swal.fire('', 'No se encontro información de asesores relacionados a la sucursal', 'warning');
                    }

                } else {
                    this.listAsesor = [];
                    this.codigoAsesor = '';
                    Swal.fire('', 'No se encontro información de asesores relacionados a la sucursal', 'warning');
                }
            });
        }
    }

    valida(): boolean{
        if(this.codigoRegion == ""){
            Swal.fire('', 'Favor de seleccionar un valor para la región', 'warning');
            return false;
        }
        if(this.codigoSucursal == ""){
            Swal.fire('', 'Favor de seleccionar un valor para la sucursal', 'warning');
            return false;
        }
        if(this.codigoAsesor == ""){
            Swal.fire('', 'Favor de seleccionar un valor para el asesor', 'warning');
            return false;
        }
        if(this.codigoTipoProducto == ""){
            Swal.fire('', 'Favor de seleccionar el tipo de producto', 'warning');
            return false;
        }

        return true;
    }
}
