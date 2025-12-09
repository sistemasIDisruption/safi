import { Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { MAT_DATE_FORMATS } from "@angular/material/core";
import { Helper } from "src/app/helpers/helper";
import { Ws_ReportesService } from "src/app/services/SOAP/ws_reportes.service";
import Swal from "sweetalert2";
import * as Excel from 'exceljs';
import * as FileSaver from "file-saver";
import { MatTableDataSource } from "@angular/material/table";
import { MatPaginator, PageEvent } from "@angular/material/paginator";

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

interface IReporte {
    CVE_USUARIO: string,
    CDGEM: string,
    REGION: string,
    COD_SUCURSAL: string,
    NOM_SUCURSAL: string,
    COD_ASESOR: string,
    NOM_ASESOR: string,
    NUM_NOMINA: string,
    CDGCLNS: string,
    CLNS: string,
    NOMCLNS: string,
    CICLO: string,
    FINICIO: any,
    FFIN: any,
    FLIQUIDA: any,
    MONTO_ENTREGADO: number,
    TASA: number;
    PLAZO: number;
    SDOCAPITAL: number;
    SDOTOTAL: number;
    SDO_INT_DEV_NO_COB: number;
    SDO_INT_POR_DEV: number;
    DIAS_MORA: number;
    MORA_CAPITAL: number;
    MORA_TOTAL: number;
    FUENTE_FONDEO: string,
    TIPO_CART: string,
    JEFE: string,
    NOM_JEFE: string,
    NOMINA_JEFE: string,
    TIPOPROD: string,
    FCALC: any,
    DIAS_ATRASO: number,
    CDGDEPE: string,
    NOMDEPE: string,
}

@Component({
    selector: 'app-saldos-al-cierre',
    templateUrl: './saldos-al-cierre.html',
    styleUrls: ['./saldos-al-cierre.scss'],
    providers: [ {
        provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS,
    }]
})
export class SaldosAlCierreComponent implements OnInit{

    vUsuario: string = 'GOMH';
    //vUsuario: string = 'SDMA';
    //vUsuario: string = 'CHEF';
    vPuesto: string = 'D';
    //vPuesto: string = 'A';
    //vPuesto: string = 'C';

    vInicio: Date;
    vReporte: IReporte;
    listReporte: IReporte[] = [];

    htmlPagina: number = 1;
    htmlConteo: number = 0;
    htmlDisableExcel: boolean;

    fecha: string = '';

    displayedColumns: string[] = ['TIPOPROD', 'REGION', 'COD_SUCURSAL', 'NOM_SUCURSAL', 'COD_ASESOR', 'NOM_ASESOR', 'NUM_NOMINA', 'CDGCLNS', 'NOMCLNS'
    , 'CICLO', 'FINICIO', 'FFIN', 'FLIQUIDA', 'MONTO_ENTREGADO', 'TASA', 'PLAZO', 'SDOCAPITAL', 'SDOTOTAL', 'SDO_INT_DEV_NO_COB', 'SDO_INT_POR_DEV'
    , 'MORA_CAPITAL', 'MORA_TOTAL', 'DIAS_MORA', 'TIPO_CART', 'JEFE', 'NOM_JEFE', 'NOMINA_JEFE', 'CDGDEPE', 'NOMDEPE'];
    dataSource = new MatTableDataSource<IReporte>(this.listReporte);

    @ViewChild('paginator') paginator!: MatPaginator;
    @ViewChild('pagFocus', { read: ElementRef }) pagFocus!: ElementRef;
    @ViewChild('topElement') topElement!: ElementRef;

    constructor(private _wsReportesService: Ws_ReportesService){

        const today = new Date();
        this.vInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));
        this.vReporte = this.inicializaReporte();

        this.htmlDisableExcel = false;

        this.dataSource.paginator = this.paginator;
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));
    }

    descargar(){
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        if(this.listReporte.length){
            const title = 'Saldos al cierre al ' + this.fecha;
            const header = ['TIPO PRODUCTO', 'REGION', 'SUCURSAL', 'NOMBRE SUCURSAL', 'ASESOR', 'NOMBRE ASESOR', 'NUMERO NOMINA', 'CODIGO',
                'NOMBRE', 'CICLO', 'INICIO', 'FIN', 'FECHA LIQUIDA', 'MONTO ENTREGADO', 'TASA', 'PLAZO', 'SALDO CAPITAL', 'SALDO TOTAL',
            'SDO INTERES DEVENGADO NO COBRADO', 'SDO INTERES POR DEVENGAR', 'MORA CAPITAL', 'MORA TOTAL', 'DIAS MORA', 'TIPO CARTERA',
            'JEFE', 'NOMBRE JEFE','NOMINA JEFE', 'CODIGO DESPACHO', 'NOMBRE DESPACHO']; 

            const workbook = new Excel.Workbook();
            const worksheet = workbook.addWorksheet('Reporte');
            
            const titleRow = worksheet.addRow([title]);
            titleRow.font = { name: 'Calibri', family: 4, size: 16, bold: true };
            
            worksheet.addRow([]);
            const headerRow = worksheet.addRow(header);
        
            headerRow.eachCell((cell) => {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'fff3cd' }, bgColor: { argb: 'fff3cd' } };
              cell.font = { name: 'Calibri', family: 4, size: 11, bold: true, color: { argb: '#856404' } };
              cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
              cell.alignment = { vertical: 'middle', horizontal: 'center' };
            });

            for (const index of this.listReporte) {
                const data = worksheet.addRow([
                    index.TIPOPROD, index.REGION, index.COD_SUCURSAL, index.NOM_SUCURSAL, index.COD_ASESOR, index.NOM_ASESOR, index.NUM_NOMINA, index.CDGCLNS,
                    index.NOMCLNS, index.CICLO, index.FINICIO, index.FFIN, index.FLIQUIDA, index.MONTO_ENTREGADO, index.TASA, index.PLAZO,
                    index.SDOCAPITAL, index.SDOTOTAL, index.SDO_INT_DEV_NO_COB, index.SDO_INT_POR_DEV, index.MORA_CAPITAL, index.MORA_TOTAL,
                    index.DIAS_MORA, index.TIPO_CART, index.JEFE, index.NOM_JEFE, index.NOMINA_JEFE, index.CDGDEPE, index.NOMDEPE
                ]);
                
                data.eachCell((cell) => {
                  cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                });
            }

            worksheet.getColumn(1).width = 30; // Tipo producto
            worksheet.getColumn(2).width = 15; // Region
            worksheet.getColumn(3).width = 15; // Sucursal
            worksheet.getColumn(4).width = 25; // Nombre Sucursal
            worksheet.getColumn(5).width = 15; // Codigo asesor
            worksheet.getColumn(6).width = 50; // Asesor
            worksheet.getColumn(7).width = 25; // Nomina asesor
            worksheet.getColumn(8).width = 15; // Codigo
            worksheet.getColumn(9).width = 30; // Nombre
            worksheet.getColumn(10).width = 10; // Ciclo
            worksheet.getColumn(11).width = 15; // Inicio
            worksheet.getColumn(12).width = 15; // Fin
            worksheet.getColumn(13).width = 15; // Fecha liquida
            worksheet.getColumn(14).width = 25; // Monto entregado
            worksheet.getColumn(15).width = 10; // Tasa
            worksheet.getColumn(16).width = 10; // Plazo
            worksheet.getColumn(17).width = 20; // Saldo capital
            worksheet.getColumn(18).width = 20; // Saldo total
            worksheet.getColumn(19).width = 40; // Saldo interes devengado no cobrado
            worksheet.getColumn(20).width = 35; // Saldo interes por devengar
            worksheet.getColumn(21).width = 20; // Mora capital
            worksheet.getColumn(22).width = 20; // Mora total
            worksheet.getColumn(23).width = 15; // Dias mora
            worksheet.getColumn(24).width = 20; // Tipo cartera
            worksheet.getColumn(25).width = 15; // Codigo Jefe
            worksheet.getColumn(26).width = 40; // Nombre Jefe
            worksheet.getColumn(27).width = 15; // Nomina Jeje
            worksheet.getColumn(28).width = 25; // Codigo despacho
            worksheet.getColumn(29).width = 40; // Nombre despacho
            worksheet.addRow([]);
        
            // Generate Excel File with given name
            workbook.xlsx.writeBuffer().then((data) => {
              const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
              FileSaver.saveAs(blob, 'Saldos al cierre al ' + this.fecha + '.xlsx');
            });

            Swal.close();
            Swal.fire('Descarga completa', '', 'success');
        } else {
            Swal.fire('', 'Favor de generar la información a exportar', 'warning');
        }
    }

    generar(){
        this.listReporte = [];
        this.fecha = this.vInicio.getDate().toString().padStart(2, "0") + '/' + (this.vInicio.getMonth() + 1).toString().padStart(2, "0") + '/' + this.vInicio.getFullYear();
        
        this.htmlConteo = 0;
        this.htmlDisableExcel = false;

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this._wsReportesService.getRepSaldoCierre(this.fecha, this.vUsuario).subscribe( resultado => {
            
            if(resultado != "") {
                let table = resultado['NewDataSet'];

                if(table != ""){
                    let array: [] = table['Table'];

                    array.forEach(element => { 
                        let informacion: IReporte = this.inicializaReporte();

                        informacion.CVE_USUARIO = element['CVE_USUARIO'] != undefined? element['CVE_USUARIO'][0]: '';
                        informacion.CDGEM = element['CDGEM'] != undefined? element['CDGEM'][0]: '';
                        informacion.REGION = element['REGION'] != undefined? element['REGION'][0]: '';
                        informacion.COD_SUCURSAL = element['COD_SUCURSAL'] != undefined? element['COD_SUCURSAL'][0]: '';
                        informacion.NOM_SUCURSAL = element['NOM_SUCURSAL'] != undefined? element['NOM_SUCURSAL'][0]: '';
                        informacion.COD_ASESOR = element['COD_ASESOR'] != undefined? element['COD_ASESOR'][0]: '';
                        informacion.NOM_ASESOR = element['NOM_ASESOR'] != undefined? element['NOM_ASESOR'][0]: '';
                        informacion.NUM_NOMINA = element['NUM_NOMINA'] != undefined? element['NUM_NOMINA'][0]: '';
                        informacion.CDGCLNS = element['CDGCLNS'] != undefined? element['CDGCLNS'][0]: '';
                        informacion.CLNS = element['CLNS'] != undefined? element['CLNS'][0]: '';
                        informacion.NOMCLNS = element['NOMCLNS'] != undefined? element['NOMCLNS'][0]: '';
                        informacion.CICLO = element['CICLO'] != undefined? element['CICLO'][0]: '';

                        let valor = element['INICIO'] != undefined? element['INICIO'][0]  : '';
                        
                        if(valor != '')
                            informacion.FINICIO = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                        else
                            informacion.FINICIO = '';

                        valor = element['FIN'] != undefined? element['FIN'][0]  : '';
                        if(valor != '')
                            informacion.FFIN = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5))  - 1, Number(valor.substring(0,2)));
                        else
                            informacion.FFIN = '';

                        valor = element['FLIQUIDA'] != undefined? element['FLIQUIDA'][0]  : '';
                        if(valor != '')
                            informacion.FLIQUIDA = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5))  - 1, Number(valor.substring(0,2)));
                        else
                            informacion.FLIQUIDA = '';

                        informacion.MONTO_ENTREGADO = element['MONTO_ENTREGADO'] != undefined? Number(element['MONTO_ENTREGADO'][0]): 0;
                        informacion.TASA = element['TASA'] != undefined? Number(element['TASA'][0]): 0;
                        informacion.PLAZO = element['PLAZO'] != undefined? Number(element['PLAZO'][0]): 0;
                        informacion.SDOCAPITAL = element['SDOCAPITAL'] != undefined? Number(element['SDOCAPITAL'][0]): 0;
                        informacion.SDOTOTAL = element['SDOTOTAL'] != undefined? Number(element['SDOTOTAL'][0]): 0;
                        informacion.SDO_INT_DEV_NO_COB = element['SDO_INT_DEV_NO_COB'] != undefined? Number(element['SDO_INT_DEV_NO_COB'][0]): 0;
                        informacion.SDO_INT_POR_DEV = element['SDO_INT_POR_DEV'] != undefined? Number(element['SDO_INT_POR_DEV'][0]): 0;
                        informacion.DIAS_MORA = element['DIAS_MORA'] != undefined? Number(element['DIAS_MORA'][0]): 0;
                        informacion.MORA_CAPITAL = element['MORA_CAPITAL'] != undefined? Number(element['MORA_CAPITAL'][0]): 0;
                        informacion.MORA_TOTAL = element['MORA_TOTAL'] != undefined? Number(element['MORA_TOTAL'][0]): 0;
                        informacion.FUENTE_FONDEO = element['FUENTE_FONDEO'] != undefined? element['FUENTE_FONDEO'][0]: '';
                        informacion.TIPO_CART = element['TIPO_CART'] != undefined? element['TIPO_CART'][0]: '';
                        informacion.JEFE = element['JEFE'] != undefined? element['JEFE'][0]: '';
                        informacion.NOM_JEFE = element['NOM_JEFE'] != undefined? element['NOM_JEFE'][0]: '';
                        informacion.NOMINA_JEFE = element['NOMINA_JEFE'] != undefined? element['NOMINA_JEFE'][0]: '';
                        informacion.TIPOPROD = element['TIPOPROD'] != undefined? element['TIPOPROD'][0]: '';
                        informacion.FCALC = element['FCALC'] != undefined? element['FCALC'][0]: '';
                        informacion.DIAS_ATRASO = element['DIAS_ATRASO'] != undefined? Number(element['DIAS_ATRASO'][0]): 0;
                        informacion.CDGDEPE = element['CDGDEPE'] != undefined? element['CDGDEPE'][0]: '';
                        informacion.NOMDEPE = element['NOMDEPE'] != undefined? element['NOMDEPE'][0]: '';

                        this.listReporte.push(informacion);
                    });

                    if(this.listReporte.length > 0) {
                        this.dataSource = new MatTableDataSource<IReporte>(this.listReporte);
                        this.dataSource.paginator = this.paginator;
                        this.htmlConteo = this.listReporte.length;
                        setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
                        this.htmlDisableExcel = true;
                    } else {
                        Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');    
                    }

                    Swal.close();
                } else {
                    Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');
                }
            } else {
                Swal.fire('', 'No se encontro información relacionada con los datos de consulta', 'warning');
            }
        });
    }

    inicializaReporte(): IReporte{
        this.vReporte = {
            CVE_USUARIO: '',
            CDGEM: '',
            REGION: '',
            COD_SUCURSAL: '',
            NOM_SUCURSAL: '',
            COD_ASESOR: '',
            NOM_ASESOR: '',
            NUM_NOMINA: '',
            CDGCLNS: '',
            CLNS: '',
            NOMCLNS: '',
            CICLO: '',
            FINICIO: null,
            FFIN: null,
            FLIQUIDA: null,
            MONTO_ENTREGADO: 0,
            TASA: 0,
            PLAZO: 0,
            SDOCAPITAL: 0,
            SDOTOTAL: 0,
            SDO_INT_DEV_NO_COB: 0,
            SDO_INT_POR_DEV: 0,
            DIAS_MORA: 0,
            MORA_CAPITAL: 0,
            MORA_TOTAL: 0,
            FUENTE_FONDEO: '',
            TIPO_CART: '',
            JEFE: '',
            NOM_JEFE: '',
            NOMINA_JEFE: '',
            TIPOPROD: '',
            FCALC: null,
            DIAS_ATRASO: 0,
            CDGDEPE: '',
            NOMDEPE: '',
        }

        return this.vReporte;
    }

    limpiar(){
        const today = new Date();
        this.vInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.fecha = '';

        this.vReporte = this.inicializaReporte();
        this.listReporte = [];
        this.dataSource = new MatTableDataSource<IReporte>(this.listReporte);
        this.paginator.pageIndex = 0;
        this.dataSource.paginator = this.paginator;

        this.htmlConteo = 0;
        this.htmlDisableExcel = false;
    }

    pageChange(pageEvent: PageEvent){
        setTimeout(() => this.pagFocus.nativeElement.scrollIntoView({ behavior: 'smooth', block: "end" }));
    }
}