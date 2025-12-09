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
    TIPOPROD: string,
    NOMRG: string,
    CDGCO: string,
    NOMCO: string,
    CDGOCPE: string,
    NOMOCPE: string,
    CDGNS: string,
    NOMNS: string,
    CICLO: string,
    CDGCL: string,
    NOMBRE: string,
    FINICIO: any,
    FFIN: any,
    FLIQUIDA: any,
    CANTENTRE: number,
    TASA: number,
    PLAZO: number,
    SDO_CAPITAL: number,
    SDO_TOTAL: number,
    SDO_INT_DEV_NO_COB: number,
    SDO_INT_POR_DEV: number,
    DIAS_MORA: number,
    MORA_CAPITAL_IND: number,
    MORA_TOTAL_IND: number,
    NOMORF: string,
    NOMLC: string,
    NOMDISP: string,
    NOMPI: string,
    ESTPRONAFIM: string,
    RANGO_MORA: string,
    REP_CRED_VENC: number,
    TIPO_CART: string,
    SALDO_GL: number,
    FREC_PAGO: string,
    CDGDEPE: string,
    NOMDEPE: string,
}

@Component({
    selector: 'app-saldos-al-cierre-de-acreditado',
    templateUrl: './saldos-al-cierre-de-acreditado.html',
    styleUrls: ['./saldos-al-cierre-de-acreditado.scss'],
    providers: [ {
        provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS,
    }]
})
export class SaldosAlCierreDeAcreditadoComponent implements OnInit {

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

    displayedColumns: string[] = ['TIPOPROD', 'NOMRG', 'CDGCO', 'NOMCO', 'CDGOCPE', 'NOMOCPE', 'CDGNS', 'NOMNS', 'CICLO', 'CDGCL', 'NOMBRE', 'FINICIO', 'FFIN', 'FLIQUIDA'
    , 'CANTENTRE', 'TASA', 'PLAZO', 'SDO_CAPITAL', 'SDO_TOTAL', 'SDO_INT_DEV_NO_COB', 'SDO_INT_POR_DEV', 'DIAS_MORA', 'MORA_CAPITAL_IND', 'MORA_TOTAL_IND', 'NOMORF'
    , 'NOMLC', 'NOMDISP', 'NOMPI', 'ESTPRONAFIM', 'RANGO_MORA', 'REP_CRED_VENC', 'TIPO_CART', 'SALDO_GL', 'FREC_PAGO', 'CDGDEPE', 'NOMDEPE'];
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
            const title = 'Saldos al cierre al de acreditado al ' + this.fecha;
            const header = ['TIPO PRODUCTO', 'REGION', 'SUCURSAL', 'NOMBRE SUCURSAL', 'ASESOR', 'NOMBRE ASESOR', 'GRUPO', 'NOMBRE GRUPO',
                'CICLO', 'ACREDITADO', 'NOMBRE ACREDITADO', 'INICIO', 'FIN', 'FECHA LIQUIDA', 'MONTO ENTREGADO', 'TASA', 'PLAZO', 'SALDO CAPITAL',
                'SALDO TOTAL', 'SDO INTERES DEVENGADO NO COBRADO', 'SDO INTERES POR DEVENGAR', 'DIAS MORA', 'MORA CAPITAL', 'MORA TOTAL', 'ORG FONDEADORA',
                'LINEA DE CREDITO', 'DISPOSICION', 'DESTINO CREDITO', 'ESTATUS FND', 'RANGO MORA FND', 'CONSULTA SALDO VENCIDO', 'TIPO CARTERA',
                'SALDO GL', 'FREC. DE PAGO', 'CODIGO DESPACHO', 'NOMBRE DESPACHO',]; 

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
                    index.TIPOPROD, index.NOMRG, index.CDGCO, index.NOMCO, index.CDGOCPE, index.NOMOCPE, index.CDGNS, index.NOMNS, index.CICLO,
                    index.CDGCL, index.NOMBRE, index.FINICIO, index.FFIN, index.FLIQUIDA, index.CANTENTRE, index.TASA, index.PLAZO, index.SDO_CAPITAL,
                    index.SDO_TOTAL, index.SDO_INT_DEV_NO_COB, index.SDO_INT_POR_DEV, index.DIAS_MORA, index.MORA_CAPITAL_IND, index.MORA_TOTAL_IND,
                    index.NOMORF, index.NOMLC, index.NOMDISP, index.NOMPI, index.ESTPRONAFIM, index.RANGO_MORA, index.REP_CRED_VENC, index.TIPO_CART,
                    index.SALDO_GL, index.FREC_PAGO, index.CDGDEPE, index.NOMDEPE,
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
            worksheet.getColumn(7).width = 15; // Grupo
            worksheet.getColumn(8).width = 50; // Nombre grupo
            worksheet.getColumn(9).width = 10; // Ciclo
            worksheet.getColumn(10).width = 15; // Acreditado
            worksheet.getColumn(11).width = 50; // Nombre Acreditado
            worksheet.getColumn(12).width = 15; // Inicio
            worksheet.getColumn(13).width = 15; // Fin
            worksheet.getColumn(14).width = 15; // Fecha liquida
            worksheet.getColumn(15).width = 25; // Monto entregado
            worksheet.getColumn(16).width = 10; // Tasa
            worksheet.getColumn(17).width = 10; // Plazo
            worksheet.getColumn(18).width = 20; // Saldo capital
            worksheet.getColumn(19).width = 20; // Saldo total
            worksheet.getColumn(20).width = 40; // Saldo interes devengado no cobrado
            worksheet.getColumn(21).width = 35; // Saldo interes por devengar
            worksheet.getColumn(22).width = 15; // Dias mora
            worksheet.getColumn(23).width = 15; // Mora capital
            worksheet.getColumn(24).width = 15; // Mora total
            worksheet.getColumn(25).width = 40; // Organización Fondeadora
            worksheet.getColumn(26).width = 40; // Linea Crédito
            worksheet.getColumn(27).width = 40; // Disposicion
            worksheet.getColumn(28).width = 70; // Destino Credito
            worksheet.getColumn(29).width = 15; // Estatus FND
            worksheet.getColumn(30).width = 25; // Rango Mora Fn
            worksheet.getColumn(31).width = 30; // Consulta Saldo Vencido
            worksheet.getColumn(32).width = 15; // Tipo Cartera
            worksheet.getColumn(33).width = 15; // Saldo GL
            worksheet.getColumn(34).width = 20; // Frecuencia de pago
            worksheet.getColumn(35).width = 35; // Codigo despacho
            worksheet.getColumn(36).width = 35; // Nombre despacho
            worksheet.addRow([]);
        
            workbook.xlsx.writeBuffer().then((data) => {
              const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
              FileSaver.saveAs(blob, 'Saldos al cierre al de acreditado al ' + this.fecha + '.xlsx');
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
        this._wsReportesService.getRepSaldoCierreDeAcreditado(this.fecha, this.vUsuario).subscribe( resultado => {
            
            if(resultado != "") {
                let table = resultado['NewDataSet'];

                if(table != ""){
                    let array: [] = table['Table'];

                    array.forEach(element => { 
                        let informacion: IReporte = this.inicializaReporte();

                        informacion.TIPOPROD = element['TIPOPROD'] != undefined? element['TIPOPROD'][0]: '';
                        informacion.NOMRG = element['NOMRG'] != undefined? element['NOMRG'][0]: '';
                        informacion.CDGCO = element['CDGCO'] != undefined? element['CDGCO'][0]: '';
                        informacion.NOMCO = element['NOMCO'] != undefined? element['NOMCO'][0]: '';
                        informacion.CDGOCPE = element['CDGOCPE'] != undefined? element['CDGOCPE'][0]: '';
                        informacion.NOMOCPE = element['NOMOCPE'] != undefined? element['NOMOCPE'][0]: '';
                        informacion.CDGNS = element['CDGNS'] != undefined? element['CDGNS'][0]: '';
                        informacion.NOMNS = element['NOMNS'] != undefined? element['NOMNS'][0]: '';
                        informacion.CICLO = element['CICLO'] != undefined? element['CICLO'][0]: '';
                        informacion.CDGCL = element['CDGCL'] != undefined? element['CDGCL'][0]: '';
                        informacion.NOMBRE = element['NOMBRE'] != undefined? element['NOMBRE'][0]: '';

                        let valor = element['FINICIO'] != undefined? element['FINICIO'][0]  : '';
                        
                        if(valor != '')
                            informacion.FINICIO = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5)) - 1, Number(valor.substring(0,2)));
                        else
                            informacion.FINICIO = '';

                        valor = element['FFIN'] != undefined? element['FFIN'][0]  : '';
                        if(valor != '')
                            informacion.FFIN = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5))  - 1, Number(valor.substring(0,2)));
                        else
                            informacion.FFIN = '';

                        valor = element['FLIQUIDA'] != undefined? element['FLIQUIDA'][0]  : '';
                        if(valor != '')
                            informacion.FLIQUIDA = new Date(Number(valor.substring(6,10)), Number(valor.substring(3,5))  - 1, Number(valor.substring(0,2)));
                        else
                            informacion.FLIQUIDA = '';

                        informacion.CANTENTRE = element['CANTENTRE'] != undefined? Number(element['CANTENTRE'][0]): 0;
                        informacion.TASA = element['TASA'] != undefined? Number(element['TASA'][0]): 0;
                        informacion.PLAZO = element['PLAZO'] != undefined? Number(element['PLAZO'][0]): 0;
                        informacion.SDO_CAPITAL = element['SDO_CAPITAL'] != undefined? Number(element['SDO_CAPITAL'][0]): 0;
                        informacion.SDO_TOTAL = element['SDO_TOTAL'] != undefined? Number(element['SDO_TOTAL'][0]): 0;
                        informacion.SDO_INT_DEV_NO_COB = element['SDO_INT_DEV_NO_COB'] != undefined? Number(element['SDO_INT_DEV_NO_COB'][0]): 0;
                        informacion.SDO_INT_POR_DEV = element['SDO_INT_POR_DEV'] != undefined? Number(element['SDO_INT_POR_DEV'][0]): 0;
                        informacion.DIAS_MORA = element['DIAS_MORA'] != undefined? Number(element['DIAS_MORA'][0]): 0;
                        informacion.MORA_CAPITAL_IND = element['MORA_CAPITAL_IND'] != undefined? Number(element['MORA_CAPITAL_IND'][0]): 0;
                        informacion.MORA_TOTAL_IND = element['MORA_TOTAL_IND'] != undefined? Number(element['MORA_TOTAL_IND'][0]): 0;
                        informacion.NOMORF = element['NOMORF'] != undefined? element['NOMORF'][0]: '';
                        informacion.NOMLC = element['NOMLC'] != undefined? element['NOMLC'][0]: '';
                        informacion.NOMDISP = element['NOMDISP'] != undefined? element['NOMDISP'][0]: '';
                        informacion.NOMPI = element['NOMPI'] != undefined? element['NOMPI'][0]: '';
                        informacion.ESTPRONAFIM = element['ESTPRONAFIM'] != undefined? element['ESTPRONAFIM'][0]: '';
                        informacion.RANGO_MORA = element['RANGO_MORA'] != undefined? element['RANGO_MORA'][0]: '';
                        informacion.REP_CRED_VENC = element['REP_CRED_VENC'] != undefined? Number(element['REP_CRED_VENC'][0]): 0;
                        informacion.TIPO_CART = element['TIPO_CART'] != undefined? element['TIPO_CART'][0]: '';
                        informacion.SALDO_GL = element['SALDO_GL'] != undefined? Number(element['SALDO_GL'][0]): 0;
                        informacion.FREC_PAGO = element['FREC_PAGO'] != undefined? element['FREC_PAGO'][0]: '';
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
            TIPOPROD: '',
            NOMRG: '',
            CDGCO: '',
            NOMCO: '',
            CDGOCPE: '',
            NOMOCPE: '',
            CDGNS: '',
            NOMNS: '',
            CICLO: '',
            CDGCL: '',
            NOMBRE: '',
            FINICIO: null,
            FFIN: null,
            FLIQUIDA: null,
            CANTENTRE: 0,
            TASA: 0,
            PLAZO: 0,
            SDO_CAPITAL: 0,
            SDO_TOTAL: 0,
            SDO_INT_DEV_NO_COB: 0,
            SDO_INT_POR_DEV: 0,
            DIAS_MORA: 0,
            MORA_CAPITAL_IND: 0,
            MORA_TOTAL_IND: 0,
            NOMORF: '',
            NOMLC: '',
            NOMDISP: '',
            NOMPI: '',
            ESTPRONAFIM: '',
            RANGO_MORA: '',
            REP_CRED_VENC: 0,
            TIPO_CART: '',
            SALDO_GL: 0,
            FREC_PAGO: '',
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