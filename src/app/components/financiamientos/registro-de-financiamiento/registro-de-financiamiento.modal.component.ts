import { Component, Inject, OnInit } from "@angular/core"
import { FormControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog"
import { Helper } from "src/app/helpers/helper";
import { IAcreditante } from "src/app/interfaces/acreditante.interface"
import { ICatalogo } from "src/app/interfaces/catalogo.interface"
import { IFinanciamiento } from "src/app/interfaces/financiamiento.interface"
import { IUsuario } from "src/app/interfaces/usuario.interface"
import { CatalogoService } from "src/app/services/catalogo.service"
import { FinanciamientoService } from "src/app/services/financiamiento.service"
import Swal from "sweetalert2";

interface IData {
    acreditante: IAcreditante,
    financiamiento: IFinanciamiento
    operacion: number,
    usuario: IUsuario
}

interface IDocumentosOrigen {
    id_catalogo: number,
    nombre: string
}

@Component({
    selector: 'app-registro-de-financiamiento-modal',
    templateUrl:  './registro-de-financiamiento.modal.component.html',
    styleUrls: ['./registro-de-financiamiento.modal.component.scss']
})
export class RegistroDeFinanciamientoModalComponent implements OnInit{

    htmlTitulo: string = '';
    htmlDisabled: boolean;

    vFechaInicio: Date;

    vFormGroup: UntypedFormGroup;

    vFinanciamiento: IFinanciamiento;

    lMoneda: ICatalogo[] = [];
    idMoneda: number = -1;

    lDocumentosOrigen: IDocumentosOrigen[] = [];
    idDocumentosOrigen: number = -1;

    lPeriodicidad: ICatalogo[] = [];
    idPeriodicidad: number = -1;

    constructor(public _dialogRef: MatDialogRef<RegistroDeFinanciamientoModalComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private _formBuilder: UntypedFormBuilder,
                private _financiamientoService: FinanciamientoService,
                private _catalogoService: CatalogoService){

        this._dialogRef.disableClose = true;

        this.vFinanciamiento = _financiamientoService.inicializaFinanciamiento();

        this.htmlDisabled = false;

        const today = new Date();
        this.vFechaInicio = Helper.getDiaHabil(new Date(today.getFullYear(),today.getMonth(),today.getDate()));

        this.vFormGroup = this._formBuilder.group({
            id_acreditanteFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required ]),
            nombre_acreditanteFC: new UntypedFormControl({value: '', disabled:true}, [Validators.required]),
            id_financiamientoFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            documentosOrigenFC: new UntypedFormControl({value: ''}),
            nombre_1FC: new UntypedFormControl({value: ''}, [Validators.required]),
            nombre_2FC: new UntypedFormControl({value: ''}),
            apellido_paternoFC: new UntypedFormControl({value: ''}, [Validators.required]),
            apellido_maternoFC: new UntypedFormControl({value: ''}),
            monedaFC: new UntypedFormControl({value: ''}),
            monto_principalFC: new UntypedFormControl({value: ''}, [Validators.required, this.validarDecimales]),
            tasa_interes_ordinariaFC: new UntypedFormControl({value: ''}, [Validators.required, this.validarDecimales]),
            tasa_interes_moratoriaFC: new UntypedFormControl({value: ''}, [Validators.required, this.validarDecimales]),
            periodicidadFC: new UntypedFormControl({value: ''}),
            amortizacionFC: new UntypedFormControl({value: ''}, [Validators.required, this.validarDecimales]),
            amortizacion_voluntariaFC: new UntypedFormControl({value: ''}, [Validators.required, this.validarDecimales]),
            comisionesFC: new UntypedFormControl({value: ''}, [Validators.required]),
            otrosFC: new UntypedFormControl({value: ''}),
            fecha_pago_interesFC: new UntypedFormControl({value: ''}),
            fecha_vencimientoFC: new UntypedFormControl({value: ''}),
        });
    }

    ngOnInit(): void {
        this.htmlTitulo = 'NUEVO FINANCIAMIENTO';

        this.vFinanciamiento = this._financiamientoService.inicializaFinanciamiento();

        this.vFormGroup.get('id_financiamientoFC')?.setValue('0');

        this.vFinanciamiento.id_acreditante = this._data.acreditante.id_acreditante;
        this.vFormGroup.get('id_acreditanteFC')?.setValue(this.vFinanciamiento.id_acreditante);
        this.vFormGroup.get('nombre_acreditanteFC')?.setValue(this._data.acreditante.nombre_completo);

        this.vFormGroup.get('nombre_1FC')?.setValue('');
        this.vFormGroup.get('nombre_2FC')?.setValue('');
        this.vFormGroup.get('apellido_paternoFC')?.setValue('');
        this.vFormGroup.get('apellido_maternoFC')?.setValue('');
        this.vFormGroup.get('fecha_pago_interesFC')?.setValue(this.vFechaInicio);
        this.vFormGroup.get('monto_principalFC')?.setValue('0.00');
        this.vFormGroup.get('tasa_interes_ordinariaFC')?.setValue('0.00');
        this.vFormGroup.get('tasa_interes_moratoriaFC')?.setValue('0.00');
        this.vFormGroup.get('amortizacionFC')?.setValue('0.00');
        this.vFormGroup.get('amortizacion_voluntariaFC')?.setValue('0.00');
        this.vFormGroup.get('fecha_vencimientoFC')?.setValue(this.vFechaInicio);
        this.vFormGroup.get('comisionesFC')?.setValue('');
        this.vFormGroup.get('otrosFC')?.setValue('');

        this.lDocumentosOrigen = [];
        this.lDocumentosOrigen.push({ id_catalogo: 0, nombre: 'SELECCIONAR'});
        this.lDocumentosOrigen.push({ id_catalogo: 1, nombre: 'SI'});
        this.lDocumentosOrigen.push({ id_catalogo: 2, nombre: 'NO'});

        if(this._data.operacion === 2){
            this.htmlTitulo = 'EDITAR FINANCIAMIENTO';

            this.vFinanciamiento.id_financiamiento = this._data.financiamiento.id_financiamiento;
            this.vFormGroup.get('id_financiamientoFC')?.setValue(this.vFinanciamiento.id_financiamiento);

            this.vFinanciamiento.nombre_1 = this._data.financiamiento.nombre_1;
            this.vFormGroup.get('nombre_1FC')?.setValue(this.vFinanciamiento.nombre_1);

            this.vFinanciamiento.nombre_2 = this._data.financiamiento.nombre_2;
            this.vFormGroup.get('nombre_2FC')?.setValue(this.vFinanciamiento.nombre_2);

            this.vFinanciamiento.apellido_paterno = this._data.financiamiento.apellido_paterno;
            this.vFormGroup.get('apellido_paternoFC')?.setValue(this.vFinanciamiento.apellido_paterno);

            this.vFinanciamiento.apellido_materno = this._data.financiamiento.apellido_materno;
            this.vFormGroup.get('apellido_maternoFC')?.setValue(this.vFinanciamiento.apellido_materno);
            
            this.vFinanciamiento.monto_principal = this._data.financiamiento.monto_principal;
            this.vFormGroup.get('monto_principalFC')?.setValue(this.vFinanciamiento.monto_principal);

            this.vFinanciamiento.tasa_interes_ordinaria = this._data.financiamiento.tasa_interes_ordinaria;
            this.vFormGroup.get('tasa_interes_ordinariaFC')?.setValue(this.vFinanciamiento.tasa_interes_ordinaria);

            this.vFinanciamiento.tasa_interes_moratoria = this._data.financiamiento.tasa_interes_moratoria;
            this.vFormGroup.get('tasa_interes_moratoriaFC')?.setValue(this.vFinanciamiento.tasa_interes_moratoria);

            this.vFinanciamiento.amortizacion = this._data.financiamiento.amortizacion;
            this.vFormGroup.get('amortizacionFC')?.setValue(this.vFinanciamiento.amortizacion);
            
            this.vFinanciamiento.amortizacion_voluntaria = this._data.financiamiento.amortizacion_voluntaria;
            this.vFormGroup.get('amortizacion_voluntariaFC')?.setValue(this.vFinanciamiento.amortizacion_voluntaria);
            
            this.vFinanciamiento.comisiones = this._data.financiamiento.comisiones;
            this.vFormGroup.get('comisionesFC')?.setValue(this.vFinanciamiento.comisiones);
            
            this.vFinanciamiento.otros = this._data.financiamiento.otros;
            this.vFormGroup.get('otrosFC')?.setValue(this.vFinanciamiento.otros);

            this.vFinanciamiento.fecha_pago_interes = this._data.financiamiento.fecha_pago_interes;
            this.vFormGroup.get('fecha_pago_interesFC')?.setValue(Helper.convertDate(this._data.financiamiento.fecha_pago_interes));
            
            this.vFinanciamiento.fecha_vencimiento = this._data.financiamiento.fecha_vencimiento;
            this.vFormGroup.get('fecha_vencimientoFC')?.setValue(Helper.convertDate(this._data.financiamiento.fecha_vencimiento));

            this.vFinanciamiento.moneda = this._data.financiamiento.moneda;
            this.vFinanciamiento.periodicidad = this._data.financiamiento.periodicidad;

            this.htmlDisabled = true;
        }

        this.lMoneda = [];
        this.lPeriodicidad = [];
    
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this._catalogoService.catalogoConsulta(this.vFinanciamiento.id_empresa, 'moneda', 0, '-', 'A').subscribe(dataMoneda => {
        
            if(dataMoneda.respuesta){

                dataMoneda.empresa.catalogo.forEach(element => {
                    this.lMoneda.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                });
                this.lMoneda = this.lMoneda.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);;
                this.lMoneda.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});

                if(this.vFinanciamiento.moneda.id_catalogo > 0)
                    this.idMoneda = this.vFinanciamiento.moneda.id_catalogo;
                else
                    this.idMoneda = 0;

                this._catalogoService.catalogoConsulta(this.vFinanciamiento.id_empresa, 'periodicidad', 0, '-', 'A').subscribe(dataPeriodicidad => {
    
                    Swal.close();

                    if(dataPeriodicidad.respuesta){
    
                        dataPeriodicidad.empresa.catalogo.forEach(element => {
                            this.lPeriodicidad.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                        });
                        this.lPeriodicidad = this.lPeriodicidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);;
                        this.lPeriodicidad.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
        
                        if(this.vFinanciamiento.periodicidad.id_catalogo > 0)
                            this.idPeriodicidad = this.vFinanciamiento.periodicidad.id_catalogo;
                        else
                            this.idPeriodicidad = 0;

                        if(this._data.financiamiento.documentos_origen == 'SI')
                            this.idDocumentosOrigen = 1;
                        else if(this._data.financiamiento.documentos_origen == 'NO')
                            this.idDocumentosOrigen = 2;
                        else 
                            this.idDocumentosOrigen = 0;
    
                    } else {
                        Swal.close();
                        Swal.fire('', 'No se encontraron datos en el catalogo de periodiidad registrados', 'warning');
                    }
                }, 
                (error) => {
                    console.error(error.error);
                    
                    Swal.close();
                    Swal.fire({ 
                        title: 'Ocurrio un error en el proceso', 
                        text: error.error,
                        showConfirmButton: false,
                        icon: 'error'
                    });
                });
            } else {
                Swal.close();
                Swal.fire('', 'No se encontraron datos en el catalogo de moneda registrados', 'warning');
            }
        }, 
        (error) => {
            console.error(error.error);
            
            Swal.close();
            Swal.fire({ 
                title: 'Ocurrio un error en el proceso', 
                text: error.error,
                showConfirmButton: false,
                icon: 'error'
            });
        });
    }

    cancelar(): void{
        this._dialogRef.close(true);
    }

    enviar(): void {

        if(this.validaFinanciamiento()){
            this.vFinanciamiento.id_acreditante = this.vFormGroup.get('id_acreditanteFC')?.value;
            this.vFinanciamiento.id_financiamiento = this.vFormGroup.get('id_financiamientoFC')?.value;
            this.vFinanciamiento.nombre_1 = this.vFormGroup.get('nombre_1FC')?.value;
            this.vFinanciamiento.nombre_2 = this.vFormGroup.get('nombre_2FC')?.value;
            this.vFinanciamiento.apellido_paterno = this.vFormGroup.get('apellido_paternoFC')?.value;
            this.vFinanciamiento.apellido_materno = this.vFormGroup.get('apellido_maternoFC')?.value;
            this.vFinanciamiento.monto_principal = this.vFormGroup.get('monto_principalFC')?.value;
            this.vFinanciamiento.tasa_interes_ordinaria = this.vFormGroup.get('tasa_interes_ordinariaFC')?.value;
            this.vFinanciamiento.tasa_interes_moratoria = this.vFormGroup.get('tasa_interes_moratoriaFC')?.value;
            this.vFinanciamiento.amortizacion = this.vFormGroup.get('amortizacionFC')?.value;
            this.vFinanciamiento.amortizacion_voluntaria = this.vFormGroup.get('amortizacion_voluntariaFC')?.value;
            this.vFinanciamiento.comisiones = this.vFormGroup.get('comisionesFC')?.value;
            this.vFinanciamiento.otros = this.vFormGroup.get('otrosFC')?.value;

            if(this.idDocumentosOrigen == 1)
                this.vFinanciamiento.documentos_origen = 'SI';
            else
                this.vFinanciamiento.documentos_origen = 'NO';

            this.vFinanciamiento.moneda.id_catalogo = this.idMoneda;
            this.vFinanciamiento.periodicidad.id_catalogo = this.idPeriodicidad;

            let pagoInteres = this.vFormGroup.get('fecha_pago_interesFC')?.value;
            this.vFinanciamiento.fecha_pago_interes =  pagoInteres.getFullYear() + '/' + (pagoInteres.getMonth() + 1).toString().padStart(2, "0") + '/' + pagoInteres.getDate().toString().padStart(2, "0");
            
            let pagoVencimiento = this.vFormGroup.get('fecha_vencimientoFC')?.value;
            this.vFinanciamiento.fecha_vencimiento = pagoVencimiento.getFullYear() + '/' + (pagoVencimiento.getMonth() + 1).toString().padStart(2, "0") + '/' + pagoVencimiento.getDate().toString().padStart(2, "0");

            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();
    
            this._financiamientoService.financiamientoAccion(this._data.usuario.id_usuario, this._data.operacion, this.vFinanciamiento).subscribe(response => {
                Swal.close();
                
                if(response.respuesta){
                    Swal.fire(response.descripcion, '', 'success').then( () => { this._dialogRef.close(true); });
                } else {
                    Swal.fire({
                        title: '', 
                        text: response.descripcion, 
                        icon: 'warning',
                        footer: 'Folio: ' + response.uid});
                }
            }, 
            (error) => {
                console.error(error.error);
                
                Swal.close();
                Swal.fire({ 
                    title: 'Ocurrio un error en el proceso', 
                    text: error.error,
                    showConfirmButton: false,
                    icon: 'error'
                });
            });
        }
    }

    validarDecimales(control: any) {
        const DECIMAL_PATTERN = /^[+-]?([0-9]+([.][0-9]*)?|[.][0-9]+)$/;

        if (control.value && !DECIMAL_PATTERN.test(control.value)) {
            return { invalidDecimal: true };
        }

        return null;
    }

    validaFinanciamiento(): boolean{
        if(this.idDocumentosOrigen <= 0){
            Swal.fire('Favor de capturar los documentos origen del acreditante', '', 'warning');
            return false;
        }

        if(this.idMoneda <= 0){
            Swal.fire('Favor de capturar la personalidad del acreditante', '', 'warning');
            return false;
        }

        if(this.idPeriodicidad <= 0){
            Swal.fire('Favor de capturar el tipo del acreditante', '', 'warning');
            return false;
        }

        return true;
    }
}