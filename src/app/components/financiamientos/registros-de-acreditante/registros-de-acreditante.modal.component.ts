import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, OnInit, ViewChild } from "@angular/core";
import { FormControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Observable } from "rxjs";
import { IAcreditante, IAcreditanteContacto, IAcreditanteCuenta, IAcreditanteDomicilio, IAcreditanteRepresentante } from "src/app/interfaces/acreditante.interface";
import { ICatalogo } from "src/app/interfaces/catalogo.interface";
import { ISuplemento } from "src/app/interfaces/suplemento.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { AcreditanteService } from "src/app/services/acreditante.service";
import { CatalogoService } from "src/app/services/catalogo.service";
import { environment } from "src/environments/environment";
import Swal from "sweetalert2";
import { startWith, map } from 'rxjs/operators';
import { IColonia, IEntidad, ILocalidad, IMunicipio, IPais } from "src/app/interfaces/pais.interface";
import { PaisService } from "src/app/services/pais.service";
import { MatTableDataSource } from "@angular/material/table";

interface IData {
    suplemento: ISuplemento,
    acreditante: IAcreditante,
    operacion: number,
    usuario: IUsuario
}

@Component({
    selector: 'app-registros-de-acreditante-modal',
    templateUrl:  './registros-de-acreditante.modal.component.html',
    styleUrls: ['./registros-de-acreditante.modal.component.scss']
})
export class RegistrosDeAcreditanteModalComponent implements AfterViewInit, OnInit{

    htmlTitulo: string = '';
    htmlDisabledDenominacion: boolean;
    htmlDisabledNombre: boolean;
    htmlDisabled: boolean;
    htmlDisabledDomicilio: boolean;
    htmlDisabledContacto: boolean;
    htmlDisabledCuenta: boolean;
    htmlDisabledRepresentante: boolean;
    
    vFormGroup: UntypedFormGroup;

    vAcreditante: IAcreditante;
    vListaEstatus = ['ACTIVO', 'INACTIVO'];

    vAcreditanteContacto: IAcreditanteContacto;
    vAcreditanteCuenta: IAcreditanteCuenta;
    vAcreditanteDomicilio: IAcreditanteDomicilio;
    vAcreditanteRepresentante: IAcreditanteRepresentante;

    lAcreditanteContacto: IAcreditanteContacto[] = [];
    lAcreditanteCuenta: IAcreditanteCuenta[] = [];
    lAcreditanteDomicilio: IAcreditanteDomicilio[] = [];
    lAcreditanteRepresentante: IAcreditanteRepresentante[] = [];

    displayedColumnsDomicilio: string[] = ['calle', 'no_exterior', 'no_interior'];
    dataSourceDomicilio = new MatTableDataSource<IAcreditanteDomicilio>(this.lAcreditanteDomicilio);

    displayedColumnsContacto: string[] = ['nombre_1', 'nombre_2', 'apellido_paterno', 'apellido_materno', 'telefono_1', 'email_1'];
    dataSourceContacto = new MatTableDataSource<IAcreditanteContacto>(this.lAcreditanteContacto);
    
    displayedColumnsCuenta: string[] = ['beneficiario', 'cuenta_bancaria', 'numero_cuenta', 'clabe'];
    dataSourceCuenta = new MatTableDataSource<IAcreditanteCuenta>(this.lAcreditanteCuenta);
    
    displayedColumnsRepresentante: string[] = ['nombre_1', 'nombre_2', 'apellido_paterno', 'apellido_materno'];
    dataSourceRepresentante = new MatTableDataSource<IAcreditanteRepresentante>(this.lAcreditanteRepresentante);

    lPersonalidad: ICatalogo[] = [];
    idPersonalidad: number = -1;

    lTipoAcreditante: ICatalogo[] = [];
    idTipoAcreditante: number = -1;

    lTipoDomicilio: ICatalogo[] = [];
    idTipoDomicilio: number = -1;

    lContactoCargo: ICatalogo[] = [];
    idContactoCargo: number = -1;

    lEstadoDomicilio: ICatalogo[] = [];
    idEstadoDomicilio: number = -1;
    
    lCuentaBanco: ICatalogo[] = [];
    idCuentaBanco: number = -1;
    
    lRepresentanteCargo: ICatalogo[] = [];
    idRepresentanteCargo: number = -1;
    
    lPais: IPais[] = [];
    idPais: number = -1;
    controlPais = new FormControl();
    lFilterPais: Observable<IPais[]>;

    lEntidad: IEntidad[] = [];
    idEntidad: number = -1;
    controlEntidad = new FormControl();
    lFilterEntidad: Observable<IEntidad[]>;

    lMunicipio: IMunicipio[] = [];
    idMunicipio: number = -1;
    controlMunicipio = new FormControl();
    lFilterMunicipio: Observable<IMunicipio[]>;
    
    lLocalidad: ILocalidad[] = [];
    idLocalidad: number = -1;
    controlLocalidad = new FormControl();
    lFilterLocalidad: Observable<ILocalidad[]>;
    
    lColonia: IColonia[] = [];
    idColonia: number = -1;
    controlColonia = new FormControl();
    lFilterColonia: Observable<IColonia[]>;
    vCodigoPostal: string = '';

    @ViewChild('inputPais', { read: ElementRef }) inputPais!: ElementRef;
    @ViewChild('inputEntidad', { read: ElementRef }) inputEntidad!: ElementRef;
    @ViewChild('inputMunicipio', { read: ElementRef }) inputMunicipio!: ElementRef;
    @ViewChild('inputLocalidad', { read: ElementRef }) inputLocalidad!: ElementRef;
    @ViewChild('inputLColonia', { read: ElementRef }) inputColonia!: ElementRef;
    
    constructor(public _dialogRef: MatDialogRef<RegistrosDeAcreditanteModalComponent>,
                @Inject(MAT_DIALOG_DATA) public _data: IData,
                private _formBuilder: UntypedFormBuilder,
                private _acreditanteService: AcreditanteService,
                private _catalogoService: CatalogoService,
                private _paisService: PaisService,
                private _cd: ChangeDetectorRef){

        this._dialogRef.disableClose = true;

        this.vAcreditante = this._acreditanteService.inicializaAcreditante();
        this.vAcreditanteContacto = this._acreditanteService.inicializaAcreditanteContacto();
        this.vAcreditanteCuenta = this._acreditanteService.inicializaAcreditanteCuenta();
        this.vAcreditanteDomicilio = this._acreditanteService.inicializaAcreditanteDomicilio();
        this.vAcreditanteRepresentante = this._acreditanteService.inicializaAcreditanteRepresentante();

        this.htmlDisabledDenominacion = false;
        this.htmlDisabledNombre = false;
        this.htmlDisabled = false;
        this.htmlDisabledDomicilio = false;
        this.htmlDisabledContacto = false;
        this.htmlDisabledCuenta = false;
        this.htmlDisabledRepresentante = false;

        this.vFormGroup = this._formBuilder.group({
            // Acreditante
            id_suplementoFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            clave_suplementoFC: new UntypedFormControl({value: '', disabled:true}, [Validators.required]),
            id_acreditanteFC: new UntypedFormControl({value: '', disabled: true}, [Validators.required]),
            denominacionFC: new UntypedFormControl({value: ''}),
            nombre_1FC: new UntypedFormControl({value: ''}),
            nombre_2FC: new UntypedFormControl({value: ''}),
            apellido_paternoFC: new UntypedFormControl({value: ''}),
            apellido_maternoFC: new UntypedFormControl({value: ''}),
            personalidadFC: new UntypedFormControl({value: ''}),
            tipoAcreditanteFC: new UntypedFormControl({value: ''}),
            estatusFC: new UntypedFormControl(''),
            //Domicilio
            id_acreditante_domicilioFC: new UntypedFormControl({value: '', disabled: true}),
            tipo_domicilioFC: new UntypedFormControl({value: ''}),
            controlPaisFC: new UntypedFormControl({value: ''}),
            controlEntidadFC: new UntypedFormControl({value: ''}),
            controlMunicipioFC: new UntypedFormControl({value: ''}),
            controlLocalidadFC: new UntypedFormControl({value: ''}),
            controlColoniaFC: new UntypedFormControl({value: ''}),
            codigo_postalFC: new UntypedFormControl({value: ''}),
            estado_domicilioFC: new UntypedFormControl({value: ''}),
            domicilioCalleFC: new UntypedFormControl({value: ''}),
            domicilioNoExteriorFC: new UntypedFormControl({value: ''}),
            domicilioNoInteriorFC: new UntypedFormControl({value: ''}),
            domicilioEntreCallesFC: new UntypedFormControl({value: ''}),
            //Contacto
            id_acreditante_contactoFC: new UntypedFormControl({value: '', disabled: true}),
            contactoNombre_1FC: new UntypedFormControl({value: ''}),
            contactoNombre_2FC: new UntypedFormControl({value: ''}),
            contactoApellido_paternoFC: new UntypedFormControl({value: ''}),
            contactoApellido_maternoFC: new UntypedFormControl({value: ''}),
            contactoCargoFC: new UntypedFormControl({value: ''}),
            contactoTelefono_1FC: new UntypedFormControl({value: ''}),
            contactoEmail_1FC: new UntypedFormControl({value: ''}),
            contactoTelefono_2FC: new UntypedFormControl({value: ''}),
            contactoEmail_2FC: new UntypedFormControl({value: ''}),
            //Cuenta
            id_acreditante_cuentaFC: new UntypedFormControl({value: '', disabled: true}),
            cuentaBeneficiarioFC: new UntypedFormControl({value: ''}),
            cuentaBancoFC: new UntypedFormControl({value: ''}),
            cuentaCuenta_bancariaFC: new UntypedFormControl({value: ''}),
            cuentaNumero_cuentaFC: new UntypedFormControl({value: ''}),
            cuentaClabeFC: new UntypedFormControl({value: ''}),
            //Representante
            id_acreditante_representanteFC: new UntypedFormControl({value: '', disabled: true}),
            representanteNombre_1FC: new UntypedFormControl({value: ''}),
            representanteNombre_2FC: new UntypedFormControl({value: ''}),
            representanteApellido_paternoFC: new UntypedFormControl({value: ''}),
            representanteApellido_maternoFC: new UntypedFormControl({value: ''}),
            representanteCargoFC: new UntypedFormControl({value: ''}),
        });

        //Filter pais
        this.lFilterPais = this.controlPais.valueChanges.pipe(
            startWith(''),
            map(val => this.filterPais(val))
        ); 

        //Filter entidad
        this.lFilterEntidad = this.controlEntidad.valueChanges.pipe(
            startWith(''),
            map(val => this.filterEntidad(val))
        ); 

        //Filter municipio
        this.lFilterMunicipio = this.controlMunicipio.valueChanges.pipe(
            startWith(''),
            map(val => this.filterMunicipio(val))
        ); 

        //Filter localidad
        this.lFilterLocalidad = this.controlLocalidad.valueChanges.pipe(
            startWith(''),
            map(val => this.filterLocalidad(val))
        ); 

        //Filter colonia
        this.lFilterColonia = this.controlColonia.valueChanges.pipe(
            startWith(''),
            map(val => this.filterColonia(val))
        ); 
    }

    ngAfterViewInit(): void {
        this.vFormGroup.get('personalidadFC')?.valueChanges.subscribe(value => {
            this.vFormGroup.get('denominacionFC')?.setValue('');
            this.vFormGroup.get('nombre_1FC')?.setValue('');
            this.vFormGroup.get('nombre_2FC')?.setValue('');
            this.vFormGroup.get('apellido_paternoFC')?.setValue('');
            this.vFormGroup.get('apellido_maternoFC')?.setValue('');

            this.htmlDisabledNombre = false;
            this.htmlDisabledDenominacion = false;

            if(value == 1){
                this.htmlDisabledNombre = true;
            }
            else if(value == 2 || value == 3){
                this.htmlDisabledDenominacion = true;
            }

            if(this._data.operacion === 2){
                this.vAcreditante.denominacion = this._data.acreditante.denominacion;
                this.vFormGroup.get('denominacionFC')?.setValue(this.vAcreditante.denominacion);

                this.vAcreditante.nombre_1 = this._data.acreditante.nombre_1;
                this.vFormGroup.get('nombre_1FC')?.setValue(this.vAcreditante.nombre_1);

                this.vAcreditante.nombre_2 = this._data.acreditante.nombre_2;
                this.vFormGroup.get('nombre_2FC')?.setValue(this.vAcreditante.nombre_2);

                this.vAcreditante.apellido_paterno = this._data.acreditante.apellido_paterno;
                this.vFormGroup.get('apellido_paternoFC')?.setValue(this.vAcreditante.apellido_paterno);

                this.vAcreditante.apellido_materno = this._data.acreditante.apellido_materno;
                this.vFormGroup.get('apellido_maternoFC')?.setValue(this.vAcreditante.apellido_materno);
            }
            
            this._cd.detectChanges();
        });
    }

    ngOnInit(): void {
        
        this.htmlTitulo = 'NUEVO ACREDITANTE';

        this.vAcreditante = this._acreditanteService.inicializaAcreditante();
        
        this.vFormGroup.get('id_acreditanteFC')?.setValue('0');
        
        this.vAcreditante.id_fideicomiso = this._data.suplemento.id_fideicomiso;
        this.vAcreditante.id_suplemento = this._data.suplemento.id_suplemento;
        this.vFormGroup.get('id_suplementoFC')?.setValue(this.vAcreditante.id_suplemento);
        this.vFormGroup.get('clave_suplementoFC')?.setValue(this._data.suplemento.clave);

        this.vFormGroup.get('denominacionFC')?.setValue('');
        this.vFormGroup.get('nombre_1FC')?.setValue('');
        this.vFormGroup.get('nombre_2FC')?.setValue('');
        this.vFormGroup.get('apellido_paternoFC')?.setValue('');
        this.vFormGroup.get('apellido_maternoFC')?.setValue('');

        // this.vAcreditante.estatus = 'ACTIVO';
        // this.vFormGroup.get('estatusFC')?.setValue(this.vAcreditante.estatus);

        this.lAcreditanteDomicilio = [];
        this.dataSourceDomicilio = new MatTableDataSource<IAcreditanteDomicilio>(this.lAcreditanteDomicilio);
        this.vAcreditanteDomicilio = this._acreditanteService.inicializaAcreditanteDomicilio();

        this.lAcreditanteContacto = [];
        this.dataSourceContacto = new MatTableDataSource<IAcreditanteContacto>(this.lAcreditanteContacto);
        this.vAcreditanteContacto = this._acreditanteService.inicializaAcreditanteContacto();
        
        this.lAcreditanteCuenta = [];
        this.dataSourceCuenta = new MatTableDataSource<IAcreditanteCuenta>(this.lAcreditanteCuenta);
        this.vAcreditanteCuenta = this._acreditanteService.inicializaAcreditanteCuenta();
        
        this.lAcreditanteRepresentante = [];
        this.dataSourceRepresentante = new MatTableDataSource<IAcreditanteRepresentante>(this.lAcreditanteRepresentante);
        this.vAcreditanteRepresentante = this._acreditanteService.inicializaAcreditanteRepresentante();

        if(this._data.operacion === 2){
            this.htmlTitulo = 'EDITAR ACREDITANTE';

            //Acreditante
            this.vAcreditante.id_acreditante  = this._data.acreditante.id_acreditante;
            this.vFormGroup.get('id_acreditanteFC')?.setValue(this.vAcreditante.id_acreditante);

            this.vAcreditante.denominacion = this._data.acreditante.denominacion;
            this.vFormGroup.get('denominacionFC')?.setValue(this.vAcreditante.denominacion);

            this.vAcreditante.nombre_1 = this._data.acreditante.nombre_1;
            this.vFormGroup.get('nombre_1FC')?.setValue(this.vAcreditante.nombre_1);

            this.vAcreditante.nombre_2 = this._data.acreditante.nombre_2;
            this.vFormGroup.get('nombre_2FC')?.setValue(this.vAcreditante.nombre_2);

            this.vAcreditante.apellido_paterno = this._data.acreditante.apellido_paterno;
            this.vFormGroup.get('apellido_paternoFC')?.setValue(this.vAcreditante.apellido_paterno);

            this.vAcreditante.apellido_materno = this._data.acreditante.apellido_materno;
            this.vFormGroup.get('apellido_maternoFC')?.setValue(this.vAcreditante.apellido_materno);
            
            this.vAcreditante.personalidad = this._data.acreditante.personalidad;
            this.vAcreditante.tipo_acreditante = this._data.acreditante.tipo_acreditante;

            // this.vAcreditante.estatus = this._data.acreditante.estatus;
            // this.vFormGroup.get('estatusFC')?.setValue(this.vAcreditante.estatus);

            //Contacto
            if(this._data.acreditante.contacto.length > 0){
                this.vAcreditante.contacto = this._data.acreditante.contacto;
                this.lAcreditanteContacto = this._data.acreditante.contacto;
                this.dataSourceContacto = new MatTableDataSource<IAcreditanteContacto>(this.lAcreditanteContacto);
            }

            //Cuenta
            if(this._data.acreditante.cuenta.length > 0){
                this.vAcreditante.cuenta = this._data.acreditante.cuenta;
                this.lAcreditanteCuenta = this._data.acreditante.cuenta;
                this.dataSourceCuenta = new MatTableDataSource<IAcreditanteCuenta>(this.lAcreditanteCuenta);
            }
            
            //Domicilio
            if(this._data.acreditante.domicilio.length > 0){
                this.vAcreditante.domicilio = this._data.acreditante.domicilio;
                this.lAcreditanteDomicilio = this._data.acreditante.domicilio;
                this.dataSourceDomicilio = new MatTableDataSource<IAcreditanteDomicilio>(this.lAcreditanteDomicilio);
            }
                
            //Representante
            if(this._data.acreditante.representante.length > 0){
                this.vAcreditante.representante = this._data.acreditante.representante;
                this.lAcreditanteRepresentante = this._data.acreditante.representante;
                this.dataSourceRepresentante = new MatTableDataSource<IAcreditanteRepresentante>(this.lAcreditanteRepresentante);
            }

            this.htmlDisabled = true;
        }
        
        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();

        this.lPersonalidad = [];
        this.lTipoDomicilio = [];
        this.lEstadoDomicilio = [];
        this.lCuentaBanco = [];

        this._catalogoService.catalogoConsulta(this.vAcreditante.id_empresa, 'personalidad', 0, '-', 'A').subscribe(dataPersonalidad => {
            
            if(dataPersonalidad.respuesta){

                dataPersonalidad.empresa.catalogo.forEach(element => {
                    this.lPersonalidad.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                });
                this.lPersonalidad = this.lPersonalidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);;
                this.lPersonalidad.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});

                if(this.vAcreditante.personalidad.id_catalogo > 0)
                    this.idPersonalidad = this.vAcreditante.personalidad.id_catalogo;
                else
                    this.idPersonalidad = 0;

                this._catalogoService.catalogoConsulta(this.vAcreditante.id_empresa, 'tipo_acreditante', 0, '-', 'A').subscribe(dataTipoAcreditante => {
        
                    if(dataTipoAcreditante.respuesta){
        
                        dataTipoAcreditante.empresa.catalogo.forEach(element => {
                            this.lTipoAcreditante.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                        });
                        this.lTipoAcreditante = this.lTipoAcreditante.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);;
                        this.lTipoAcreditante.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
        
                        if(this.vAcreditante.tipo_acreditante.id_catalogo > 0)
                            this.idTipoAcreditante = this.vAcreditante.tipo_acreditante.id_catalogo;
                        else
                            this.idTipoAcreditante = 0;

                        this._catalogoService.catalogoConsulta(this.vAcreditante.id_empresa, 'tipo_domicilio', 0, '-', 'A').subscribe(dataTipoDomicilio => {
                            
                            if(dataTipoDomicilio.respuesta){

                                dataTipoDomicilio.empresa.catalogo.forEach(element => {
                                    this.lTipoDomicilio.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                                });
                                this.lTipoDomicilio = this.lTipoDomicilio.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                this.lTipoDomicilio.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
                                this.idTipoDomicilio = 0;

                                this._catalogoService.catalogoConsulta(this.vAcreditante.id_empresa, 'estado_domicilio', 0, '-', 'A').subscribe(dataEstadoDomicilio => {
                            
                                    if(dataEstadoDomicilio.respuesta){
                
                                        dataEstadoDomicilio.empresa.catalogo.forEach(element => {
                                            this.lEstadoDomicilio.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                                        });
                                        this.lEstadoDomicilio = this.lEstadoDomicilio.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                        this.lEstadoDomicilio.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
                                        this.idEstadoDomicilio = 0;

                                        this._catalogoService.catalogoConsulta(this.vAcreditante.id_empresa, 'cargo', 0, '-', 'A').subscribe(dataCargo => {
                            
                                            if(dataCargo.respuesta){
                        
                                                dataCargo.empresa.catalogo.forEach(element => {
                                                    this.lContactoCargo.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                                                    this.lRepresentanteCargo.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                                                });
                                                this.lContactoCargo = this.lContactoCargo.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                                this.lContactoCargo.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
                                                this.idContactoCargo = 0;

                                                this.lRepresentanteCargo = this.lRepresentanteCargo.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                                this.lRepresentanteCargo.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
                                                this.idRepresentanteCargo = 0;
                        
                                                this._catalogoService.catalogoConsulta(this.vAcreditante.id_empresa, 'banco', 0, '-', 'A').subscribe(dataBanco => {
                            
                                                    if(dataBanco.respuesta){
                                
                                                        dataBanco.empresa.catalogo.forEach(element => {
                                                            this.lCuentaBanco.push({id_empresa: element.id_empresa, id_catalogo: element.id_catalogo, nombre: element.nombre, estatus: element.estatus});
                                                        });
                                                        this.lCuentaBanco = this.lCuentaBanco.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                                        this.lCuentaBanco.unshift({id_empresa: 1, id_catalogo: 0, nombre: 'SELECCIONAR', estatus: 'ACTIVO'});
                                                        this.idCuentaBanco = 0;
                                
                                                        this._paisService.paisConsulta(0, '-').subscribe(dataPais => {
                
                                                            if(dataPais.respuesta){
                                                                Swal.close();
                                
                                                                dataPais.empresa.pais.forEach(element => {
                                                                    this.lPais.push({id_pais: element.id_pais, nombre: element.nombre, codigo_pais: element.codigo_pais, nombre_largo: element.nombre_largo, gentilicio: element.codigo_pais, entidad: []});
                                                                });
                                                                this.lPais = this.lPais.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                                                
                                                            } else {
                                                                Swal.close();
                                                                Swal.fire('', 'No se encontraron datos en el catalogo de paises registrados', 'warning');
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
                                                        Swal.fire('', 'No se encontraron datos en el catalogo de tipo domicilio registrados', 'warning');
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
                                                Swal.fire('', 'No se encontraron datos en el catalogo de tipo domicilio registrados', 'warning');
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
                                        Swal.fire('', 'No se encontraron datos en el catalogo de tipo domicilio registrados', 'warning');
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
                                Swal.fire('', 'No se encontraron datos en el catalogo de tipo domicilio registrados', 'warning');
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
                        Swal.fire('', 'No se encontraron datos en el catalogo de tipo de acreditante registrados', 'warning');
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
                Swal.fire('', 'No se encontraron datos en el catalogo de personalidad registrados', 'warning');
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

        if(this.validaAcreditante()){
            this.vAcreditante.id_acreditante = this.vFormGroup.get('id_acreditanteFC')?.value;
            this.vAcreditante.id_suplemento = this.vFormGroup.get('id_suplementoFC')?.value;
            this.vAcreditante.denominacion = this.vFormGroup.get('denominacionFC')?.value;
            this.vAcreditante.nombre_1 = this.vFormGroup.get('nombre_1FC')?.value;
            this.vAcreditante.nombre_2 = this.vFormGroup.get('nombre_2FC')?.value;
            this.vAcreditante.apellido_paterno = this.vFormGroup.get('apellido_paternoFC')?.value;
            this.vAcreditante.apellido_materno = this.vFormGroup.get('apellido_maternoFC')?.value;

            this.vAcreditante.personalidad.id_catalogo = this.idPersonalidad;
            this.vAcreditante.tipo_acreditante.id_catalogo = this.idTipoAcreditante;

            this.vAcreditante.contacto = [];
            this.vAcreditante.cuenta = [];
            this.vAcreditante.domicilio = [];
            this.vAcreditante.representante = [];
    
            this.vAcreditante.contacto = this.lAcreditanteContacto;
            this.vAcreditante.cuenta = this.lAcreditanteCuenta;
            this.vAcreditante.domicilio = this.lAcreditanteDomicilio;
            this.vAcreditante.representante = this.lAcreditanteRepresentante;
    
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();
    
            this._acreditanteService.acreditanteAccion(this._data.usuario.id_usuario, this._data.operacion, this.vAcreditante).subscribe(response => {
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

    validaAcreditante(): boolean{
        if(this.idPersonalidad <= 0){
            Swal.fire('Favor de capturar la personalidad del acreditante', '', 'warning');
            return false;
        }

        if(this.idTipoAcreditante <= 0){
            Swal.fire('Favor de capturar el tipo del acreditante', '', 'warning');
            return false;
        }

        if(this.htmlDisabledNombre){
            if(this.vFormGroup.get('nombre_1FC')?.value == ''){
                Swal.fire('Favor de capturar el primer nombre del acreditante', '', 'warning');
                return false;
            }

            if(this.vFormGroup.get('apellido_paternoFC')?.value == ''){
                Swal.fire('Favor de capturar el apellido paterno del acreditante', '', 'warning');
                return false;
            }
        }

        if(this.htmlDisabledDenominacion){
            if(this.vFormGroup.get('denominacionFC')?.value == ''){
                Swal.fire('Favor de capturar la denominación o razón social del acreditante', '', 'warning');
                return false;
            }
        }

        return true;
    }

    //Domicilio
    agregarDomicilio(){
        if(this.validaDomicilio()){
            if(this.vAcreditanteDomicilio.id_acreditante_domicilio == 0 ){
                this.vAcreditanteDomicilio.id_empresa = environment.id_empresa;
                this.vAcreditanteDomicilio.id_acreditante = this.vAcreditante.id_acreditante;
                this.vAcreditanteDomicilio.tipo_domicilio.id_catalogo = this.idTipoDomicilio;
                this.vAcreditanteDomicilio.estado_domicilio.id_catalogo = this.idEstadoDomicilio;
                this.vAcreditanteDomicilio.colonia.id_pais = this.idPais;
                this.vAcreditanteDomicilio.colonia.id_entidad = this.idEntidad;
                this.vAcreditanteDomicilio.colonia.id_municipio = this.idMunicipio;
                this.vAcreditanteDomicilio.colonia.id_localidad = this.idLocalidad;
                this.vAcreditanteDomicilio.colonia.id_colonia = this.idColonia;
                this.vAcreditanteDomicilio.colonia.codigo_postal = this.vCodigoPostal;
                this.vAcreditanteDomicilio.estatus = 'A';

                this.lAcreditanteDomicilio.push(this.vAcreditanteDomicilio);
                this.dataSourceDomicilio = new MatTableDataSource<IAcreditanteDomicilio>(this.lAcreditanteDomicilio);
                
                this.limpiarDomicilio();

                this.htmlDisabledDomicilio = false;
            } else {
                Swal.fire('', 'No es posible guardar un registro basado en alguno guardado, favor de capturar el nuevo registro.', 'warning');
                this.limpiarDomicilio();
            }
        }
    }

    bajaDomicilio(){
        if (this.vAcreditanteDomicilio === null || this.vAcreditanteDomicilio === undefined) {
            Swal.fire('Seleccione el domicilio a eliminar', '', 'warning');
            return;
          }
      
          Swal.fire({ 
            title: '¿Está seguro de eliminar el domicilio?',
            icon: 'question',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonText: 'Si, seguro!',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#DC3545',
            confirmButtonColor: '#28A745'
          }).then((result) => {
              if (result.value) {
              
                  let index = this.lAcreditanteDomicilio.findIndex(x => x == this.vAcreditanteDomicilio);
                  this.lAcreditanteDomicilio.splice(index, 1);
                  this.dataSourceDomicilio = new MatTableDataSource<IAcreditanteDomicilio>(this.lAcreditanteDomicilio);

                  this.limpiarDomicilio();

                    this.htmlDisabledDomicilio = false;
              }
          });
    }

    guardarDomicilio(){
        if(this.validaDomicilio()){
            if(this.vAcreditanteDomicilio.id_acreditante_domicilio > 0 ){
                let index = this.lAcreditanteDomicilio.findIndex(x => x.id_acreditante_domicilio == this.vAcreditanteDomicilio.id_acreditante_domicilio);

                this.lAcreditanteDomicilio[index].id_empresa = environment.id_empresa;
                this.lAcreditanteDomicilio[index].id_acreditante = this.vAcreditante.id_acreditante;
                this.lAcreditanteDomicilio[index].tipo_domicilio.id_catalogo = this.idTipoDomicilio;
                this.lAcreditanteDomicilio[index].estado_domicilio.id_catalogo = this.idEstadoDomicilio;
                this.lAcreditanteDomicilio[index].colonia.id_pais = this.idPais;
                this.lAcreditanteDomicilio[index].colonia.id_entidad = this.idEntidad;
                this.lAcreditanteDomicilio[index].colonia.id_municipio = this.idMunicipio;
                this.lAcreditanteDomicilio[index].colonia.id_localidad = this.idLocalidad;
                this.lAcreditanteDomicilio[index].colonia.id_colonia = this.idColonia;
                this.lAcreditanteDomicilio[index].colonia.codigo_postal = this.vCodigoPostal;
                this.lAcreditanteDomicilio[index].estatus = 'A';
    
                this.dataSourceDomicilio = new MatTableDataSource<IAcreditanteDomicilio>(this.lAcreditanteDomicilio);
    
                this.limpiarDomicilio();
    
                this.htmlDisabledDomicilio = false;
            } else {
                Swal.fire('', 'No es posible actualizar un registro nuevo, favor de eliminarlo y volverlo a capturar.', 'warning');
            }
        }
    }

    limpiarDomicilio(){
        this.vAcreditanteDomicilio = this._acreditanteService.inicializaAcreditanteDomicilio();
        this.idTipoDomicilio = 0;
        this.idEstadoDomicilio = 0;

        this.idPais = -1;
        this.idEntidad = -1;
        this.idMunicipio = -1;
        this.idLocalidad = -1;
        this.idColonia = -1;

        this.lEntidad = [];
        this.lMunicipio = [];
        this.lLocalidad = [];
        this.lColonia = [];

        this.vCodigoPostal = '';

        this.vFormGroup.get('controlPaisFC')?.setValue('');
        this.vFormGroup.get('controlEntidadFC')?.setValue('');
        this.vFormGroup.get('controlMunicipioFC')?.setValue('');
        this.vFormGroup.get('controlLocalidadFC')?.setValue('');
        this.vFormGroup.get('controlColoniaFC')?.setValue('');

        this.htmlDisabledDomicilio = false;
    }

    seleccionaDomicilio(item: IAcreditanteDomicilio){
        this.vAcreditanteDomicilio = item;

        this.vAcreditanteDomicilio.id_empresa = environment.id_empresa;
        this.vAcreditanteDomicilio.id_acreditante_domicilio = item.id_acreditante_domicilio;
        this.vAcreditanteDomicilio.id_acreditante = item.id_acreditante;
        this.vAcreditanteDomicilio.estatus = 'A';

        this.idTipoDomicilio = this.vAcreditanteDomicilio.tipo_domicilio.id_catalogo;
        //this.idEstadoDomicilio = this.vAcreditanteDomicilio.estado_domicilio.id_catalogo;

        this.htmlDisabledDomicilio = true;

        this.lEntidad = [];
        this.lMunicipio = [];
        this.lLocalidad = [];
        this.lColonia = [];
        
        let idPaisCP = item.colonia.id_pais;
        let idEntidadCP = item.colonia.id_entidad;
        let idMunicipioCP = item.colonia.id_municipio;
        let idLocalidadCP = item.colonia.id_localidad;
        let idColoniaCP = item.colonia.id_colonia;
        let codigoPostalCP = item.colonia.codigo_postal;

        let indexPais = this.lPais.findIndex(x => x.id_pais == idPaisCP);
        let vPais: IPais = this.lPais[indexPais];
        this.controlPais.setValue(vPais);

        this._paisService.entidadConsulta(idPaisCP, 0, '-').subscribe(dataEntidad => {
    
            if(dataEntidad.respuesta){

                dataEntidad.empresa.pais[0].entidad.forEach(element => {
                    this.lEntidad.push({id_pais: element.id_pais, id_entidad: element.id_entidad, nombre: element.nombre, codigo_entidad: element.codigo_entidad, abreviatura: element.abreviatura, municipio: []});
                });
                this.lEntidad = this.lEntidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                let indexEntidad = this.lEntidad.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP);
                let vEntidad: IEntidad = this.lEntidad[indexEntidad];
                this.controlEntidad.setValue(vEntidad);

                this._paisService.municipioConsulta(idPaisCP, idEntidadCP, 0, '-').subscribe(dataMunicipio => {
    
                    if(dataMunicipio.respuesta){
    
                        dataMunicipio.empresa.pais[0].entidad[0].municipio.forEach(element => {
                            this.lMunicipio.push({id_pais: element.id_pais, id_entidad: element.id_entidad, id_municipio: element.id_municipio, nombre: element.nombre
                                , codigo_municipio: element.codigo_municipio, localidad: []});
                        });
                        this.lMunicipio = this.lMunicipio.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                        let indexMunicipio = this.lMunicipio.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP && x.id_municipio == idMunicipioCP);
                        let vMunicipio: IMunicipio = this.lMunicipio[indexMunicipio];
                        this.controlMunicipio.setValue(vMunicipio);

                        this._paisService.localidadConsulta(idPaisCP, idEntidadCP, idMunicipioCP, 0, '-').subscribe(dataLocalidad => {
    
                            if(dataLocalidad.respuesta){
            
                                dataLocalidad.empresa.pais[0].entidad[0].municipio[0].localidad.forEach(element => {
                                    this.lLocalidad.push({id_pais: element.id_pais, id_entidad: element.id_entidad, id_municipio: element.id_municipio, id_localidad: element.id_localidad
                                        , nombre: element.nombre, codigo_localidad: element.codigo_localidad, colonia: []});
                                });
                                this.lLocalidad = this.lLocalidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                                let indexLocalidad = this.lLocalidad.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP && x.id_municipio == idMunicipioCP && x.id_localidad == idLocalidadCP);
                                let vLocalidad: ILocalidad = this.lLocalidad[indexLocalidad];
                                this.controlLocalidad.setValue(vLocalidad);

                                this._paisService.coloniaConsulta(idPaisCP, idEntidadCP, idMunicipioCP, idLocalidadCP, 0, '-', '-').subscribe(dataColonia => {
                                    
                                    if(dataColonia.respuesta){
                                        Swal.close();
                    
                                        dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia.forEach(element => {
                                            this.lColonia.push({id_pais: element.id_pais, nombre_pais: element.nombre_pais, id_entidad: element.id_entidad, nombre_entidad: element.nombre_entidad
                                                , id_municipio: element.id_municipio, nombre_municipio: element.nombre_municipio, id_localidad: element.id_localidad, nombre_localidad: element.nombre_localidad
                                                , id_colonia: element.id_colonia, nombre: element.nombre, codigo_colonia: element.codigo_colonia, codigo_postal: element.codigo_postal});
                                        });
                                        this.lColonia = this.lColonia.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                        let indexColonia = this.lColonia.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP && x.id_municipio == idMunicipioCP && x.id_localidad == idLocalidadCP && x.id_colonia == idColoniaCP);
                                        
                                        let vColonia: IColonia = this.lColonia[indexColonia];                                                    
                                        this.controlColonia.setValue(vColonia);
                                        this.vCodigoPostal = codigoPostalCP;

                                        this.idPais = idPaisCP;
                                        this.idEntidad = idEntidadCP;
                                        this.idMunicipio = idMunicipioCP;
                                        this.idLocalidad = idLocalidadCP;
                                        this.idColonia = idColoniaCP;
                    
                                    } else {
                                        Swal.close();
                                        Swal.fire('', 'No se encontraron datos en el catalogo de colonias registradas', 'warning');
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
                                Swal.fire('', 'No se encontraron datos en el catalogo de localidades registradas', 'warning');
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
                        Swal.fire('', 'No se encontraron datos en el catalogo de municipios registrados', 'warning');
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
                Swal.fire('', 'No se encontraron datos en el catalogo de entidades registradas', 'warning');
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

    validaDomicilio(): boolean{
        if(this.idTipoDomicilio <= 0){
            Swal.fire('Favor de capturar el tipo del domicilio', '', 'warning');
            return false;
        }
        if(this.idPais <= 0){
            Swal.fire('Favor de capturar el pais del domicilio', '', 'warning');
            return false;
        }
        if(this.idEntidad <= 0){
            Swal.fire('Favor de capturar la entidad del domicilio', '', 'warning');
            return false;
        }
        if(this.idMunicipio <= 0){
            Swal.fire('Favor de capturar el municipio del domicilio', '', 'warning');
            return false;
        }
        if(this.idLocalidad <= 0){
            Swal.fire('Favor de capturar la localidad del domicilio', '', 'warning');
            return false;
        }
        if(this.idColonia <= 0){
            Swal.fire('Favor de capturar la colonia del domicilio', '', 'warning');
            return false;
        }
        if(this.vCodigoPostal == ''){
            Swal.fire('Favor de capturar el código postal del domicilio', '', 'warning');
            return false;
        }
        // if(this.idEstadoDomicilio <= 0){
        //     Swal.fire('Favor de capturar el estado del domicilio', '', 'warning');
        //     return false;
        // }
        if(this.vAcreditanteDomicilio.calle == ''){
            Swal.fire('Favor de capturar la calle del domicilio', '', 'warning');
            return false;
        }
        if(this.vAcreditanteDomicilio.no_exterior == ''){
            Swal.fire('Favor de capturar el número exterior del domicilio', '', 'warning');
            return false;
        }
        if(this.vAcreditanteDomicilio.no_interior == ''){
            Swal.fire('Favor de capturar el número interior del domicilio', '', 'warning');
            return false;
        }
        // if(this.vAcreditanteDomicilio.entre_calles == ''){
        //     Swal.fire('Favor de capturar las entre calles del domicilio', '', 'warning');
        //     return false;
        // }

        return true;
    }

    //Contacto
    agregarContacto(){
        if(this.validaContacto()){
            if(this.vAcreditanteContacto.id_acreditante_contacto == 0 ){
                this.vAcreditanteContacto.id_empresa = environment.id_empresa;
                this.vAcreditanteContacto.id_acreditante = this.vAcreditante.id_acreditante;
                this.vAcreditanteContacto.cargo.id_catalogo = this.idContactoCargo;
                this.vAcreditanteContacto.estatus = 'A';

                this.lAcreditanteContacto.push(this.vAcreditanteContacto);
                this.dataSourceContacto = new MatTableDataSource<IAcreditanteContacto>(this.lAcreditanteContacto);
                
                this.limpiarContacto();

                this.htmlDisabledContacto = false;
            } else {
                Swal.fire('', 'No es posible guardar un registro basado en alguno guardado, favor de capturar el nuevo registro.', 'warning');
                this.limpiarContacto();
            }
        }
    }

    bajaContacto(){
        if (this.vAcreditanteContacto === null || this.vAcreditanteContacto === undefined) {
            Swal.fire('Seleccione el contacto a eliminar', '', 'warning');
            return;
          }
      
          Swal.fire({ 
            title: '¿Está seguro de eliminar el contacto?',
            icon: 'question',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonText: 'Si, seguro!',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#DC3545',
            confirmButtonColor: '#28A745'
          }).then((result) => {
              if (result.value) {
              
                  let index = this.lAcreditanteContacto.findIndex(x => x == this.vAcreditanteContacto);
                  this.lAcreditanteContacto.splice(index, 1);
                  this.dataSourceContacto = new MatTableDataSource<IAcreditanteContacto>(this.lAcreditanteContacto);

                  this.limpiarContacto();

                this.htmlDisabledContacto = false;
              }
          });
    }

    guardarContacto(){
        if(this.validaContacto()){
            if(this.vAcreditanteContacto.id_acreditante_contacto > 0 ){
                let index = this.lAcreditanteContacto.findIndex(x => x.id_acreditante_contacto == this.vAcreditanteContacto.id_acreditante_contacto);

                this.lAcreditanteContacto[index].id_empresa = environment.id_empresa;
                this.lAcreditanteContacto[index].id_acreditante = this.vAcreditante.id_acreditante;
                this.lAcreditanteContacto[index].cargo.id_catalogo = this.idContactoCargo;
                this.lAcreditanteContacto[index].estatus = 'A';
    
                this.dataSourceContacto = new MatTableDataSource<IAcreditanteContacto>(this.lAcreditanteContacto);
    
                this.limpiarContacto();
    
                this.htmlDisabledContacto = false;
            } else {
                Swal.fire('', 'No es posible actualizar un registro nuevo, favor de eliminarlo y volverlo a capturar.', 'warning');
            }
        }
    }

    limpiarContacto(){
        this.vAcreditanteContacto = this._acreditanteService.inicializaAcreditanteContacto();
        this.idContactoCargo = 0;

        this.htmlDisabledContacto = false;
    }

    seleccionaContacto(item: IAcreditanteContacto){
        this.vAcreditanteContacto = item;

        this.vAcreditanteContacto.id_empresa = environment.id_empresa;
        this.vAcreditanteContacto.id_acreditante_contacto = item.id_acreditante_contacto;
        this.vAcreditanteContacto.id_acreditante = item.id_acreditante;
        this.vAcreditanteContacto.estatus = 'A';

        this.idContactoCargo = this.vAcreditanteContacto.cargo.id_catalogo;

        this.htmlDisabledContacto = true;
    }

    validaContacto(): boolean{
        
        if(this.vAcreditanteContacto.nombre_1 == ''){
            Swal.fire('Favor de capturar el primer nombre del contacto', '', 'warning');
            return false;
        }
        if(this.vAcreditanteContacto.apellido_paterno == ''){
            Swal.fire('Favor de capturar el apellido paterno del contacto', '', 'warning');
            return false;
        }
        if(this.idContactoCargo <= 0){
            Swal.fire('Favor de capturar el cargo del contacto', '', 'warning');
            return false;
        }
        if(this.vAcreditanteContacto.telefono_1 == ''){
            Swal.fire('Favor de capturar el teléfono 1 del contacto', '', 'warning');
            return false;
        }
        if(this.vAcreditanteContacto.email_1 == ''){
            Swal.fire('Favor de capturar el email 1 del contacto', '', 'warning');
            return false;
        }

        return true;
    }

    //Cuenta
    agregarCuenta(){
        if(this.validaCuenta()){
            if(this.vAcreditanteCuenta.id_acreditante_cuenta == 0 ){
                this.vAcreditanteCuenta.id_empresa = environment.id_empresa;
                this.vAcreditanteCuenta.id_acreditante = this.vAcreditante.id_acreditante;
                this.vAcreditanteCuenta.banco.id_catalogo = this.idCuentaBanco;
                this.vAcreditanteCuenta.estatus = 'A';

                this.lAcreditanteCuenta.push(this.vAcreditanteCuenta);
                this.dataSourceCuenta = new MatTableDataSource<IAcreditanteCuenta>(this.lAcreditanteCuenta);
                
                this.limpiarCuenta();

                this.htmlDisabledCuenta = false;
            } else {
                Swal.fire('', 'No es posible guardar un registro basado en alguno guardado, favor de capturar el nuevo registro.', 'warning');
                this.limpiarCuenta();
            }
        }
    }

    bajaCuenta(){
        if (this.vAcreditanteCuenta === null || this.vAcreditanteCuenta === undefined) {
            Swal.fire('Seleccione la cuenta a eliminar', '', 'warning');
            return;
          }
      
          Swal.fire({ 
            title: '¿Está seguro de eliminar la cuenta?',
            icon: 'question',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonText: 'Si, seguro!',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#DC3545',
            confirmButtonColor: '#28A745'
          }).then((result) => {
              if (result.value) {
              
                  let index = this.lAcreditanteCuenta.findIndex(x => x == this.vAcreditanteCuenta);
                  this.lAcreditanteCuenta.splice(index, 1);
                  this.dataSourceCuenta = new MatTableDataSource<IAcreditanteCuenta>(this.lAcreditanteCuenta);

                  this.limpiarCuenta();

                this.htmlDisabledCuenta = false;
              }
          });
    }

    guardarCuenta(){
        if(this.validaCuenta()){
            if(this.vAcreditanteCuenta.id_acreditante_cuenta > 0 ){
                let index = this.lAcreditanteCuenta.findIndex(x => x.id_acreditante_cuenta == this.vAcreditanteCuenta.id_acreditante_cuenta);

                this.lAcreditanteCuenta[index].id_empresa = environment.id_empresa;
                this.lAcreditanteCuenta[index].id_acreditante = this.vAcreditante.id_acreditante;
                this.lAcreditanteCuenta[index].banco.id_catalogo = this.idCuentaBanco;
                this.lAcreditanteCuenta[index].estatus = 'A';
    
                this.dataSourceCuenta = new MatTableDataSource<IAcreditanteCuenta>(this.lAcreditanteCuenta);
    
                this.limpiarCuenta();
    
                this.htmlDisabledCuenta = false;
            } else {
                Swal.fire('', 'No es posible actualizar un registro nuevo, favor de eliminarlo y volverlo a capturar.', 'warning');
            }
        }
    }

    limpiarCuenta(){
        this.vAcreditanteCuenta = this._acreditanteService.inicializaAcreditanteCuenta();
        this.idCuentaBanco = 0;

        this.htmlDisabledCuenta = false;
    }

    seleccionaCuenta(item: IAcreditanteCuenta){
        this.vAcreditanteCuenta = item;

        this.vAcreditanteCuenta.id_empresa = environment.id_empresa;
        this.vAcreditanteCuenta.id_acreditante_cuenta = item.id_acreditante_cuenta;
        this.vAcreditanteCuenta.id_acreditante = item.id_acreditante;
        this.vAcreditanteCuenta.estatus = 'A';

        this.idCuentaBanco = this.vAcreditanteCuenta.banco.id_catalogo;

        this.htmlDisabledCuenta = true;
    }

    validaCuenta(): boolean{
        if(this.idCuentaBanco <= 0){
            Swal.fire('Favor de capturar el banco del beneficiario de la cuenta', '', 'warning');
            return false;
        }
        if(this.vAcreditanteCuenta.beneficiario == ''){
            Swal.fire('Favor de capturar el nombre del beneficiario de la cuenta', '', 'warning');
            return false;
        }
        if(this.vAcreditanteCuenta.cuenta_bancaria == ''){
            Swal.fire('Favor de capturar la cuenta bancaria del beneficiario de la cuenta', '', 'warning');
            return false;
        }
        if(this.vAcreditanteCuenta.numero_cuenta == ''){
            Swal.fire('Favor de capturar el número de cuenta del beneficiario de la cuenta', '', 'warning');
            return false;
        }
        if(this.vAcreditanteCuenta.clabe == ''){
            Swal.fire('Favor de capturar la clabe interbancaria del beneficiario de la cuenta', '', 'warning');
            return false;
        }

        return true;
    }

    //Representante
    agregarRepresentante(){
        if(this.validaRepresentante()){
            if(this.vAcreditanteRepresentante.id_acreditante_representante == 0 ){
                this.vAcreditanteRepresentante.id_empresa = environment.id_empresa;
                this.vAcreditanteRepresentante.id_acreditante = this.vAcreditante.id_acreditante;
                this.vAcreditanteRepresentante.cargo.id_catalogo = this.idRepresentanteCargo;
                this.vAcreditanteRepresentante.estatus = 'A';

                this.lAcreditanteRepresentante.push(this.vAcreditanteRepresentante);
                this.dataSourceRepresentante = new MatTableDataSource<IAcreditanteRepresentante>(this.lAcreditanteRepresentante);
                
                this.limpiarRepresentante();

                this.htmlDisabledRepresentante = false;
            } else {
                Swal.fire('', 'No es posible guardar un registro basado en alguno guardado, favor de capturar el nuevo registro.', 'warning');
                this.limpiarRepresentante();
            }
        }
    }

    bajaRepresentante(){
        if (this.vAcreditanteRepresentante === null || this.vAcreditanteRepresentante === undefined) {
            Swal.fire('Seleccione el representante a eliminar', '', 'warning');
            return;
          }
      
          Swal.fire({ 
            title: '¿Está seguro de eliminar el representante?',
            icon: 'question',
            showConfirmButton: true,
            showCancelButton: true,
            confirmButtonText: 'Si, seguro!',
            cancelButtonText: 'Cancelar',
            cancelButtonColor: '#DC3545',
            confirmButtonColor: '#28A745'
          }).then((result) => {
              if (result.value) {
              
                  let index = this.lAcreditanteRepresentante.findIndex(x => x == this.vAcreditanteRepresentante);
                  this.lAcreditanteRepresentante.splice(index, 1);
                  this.dataSourceRepresentante = new MatTableDataSource<IAcreditanteRepresentante>(this.lAcreditanteRepresentante);

                  this.limpiarRepresentante();

                this.htmlDisabledRepresentante = false;
              }
          });
    }

    guardarRepresentante(){
        if(this.validaRepresentante()){
            if(this.vAcreditanteRepresentante.id_acreditante_representante > 0 ){
                
                let index = this.lAcreditanteRepresentante.findIndex(x => x.id_acreditante_representante == this.vAcreditanteRepresentante.id_acreditante_representante);
                
                this.lAcreditanteRepresentante[index].id_empresa = environment.id_empresa;
                this.lAcreditanteRepresentante[index].id_acreditante = this.vAcreditante.id_acreditante;
                this.lAcreditanteRepresentante[index].cargo.id_catalogo = this.idRepresentanteCargo;
                this.lAcreditanteRepresentante[index].estatus = 'A';
    
                this.dataSourceRepresentante = new MatTableDataSource<IAcreditanteRepresentante>(this.lAcreditanteRepresentante);
    
                this.limpiarRepresentante();
    
                this.htmlDisabledRepresentante = false;
            } else {
                Swal.fire('', 'No es posible actualizar un registro nuevo, favor de eliminarlo y volverlo a capturar.', 'warning');
            }
        }
    }

    limpiarRepresentante(){
        this.vAcreditanteRepresentante = this._acreditanteService.inicializaAcreditanteRepresentante();
        this.idRepresentanteCargo = 0;

        this.htmlDisabledRepresentante = false;
    }

    seleccionaRepresentante(item: IAcreditanteRepresentante){
        this.vAcreditanteRepresentante = item;

        this.vAcreditanteRepresentante.id_empresa = environment.id_empresa;
        this.vAcreditanteRepresentante.id_acreditante_representante = item.id_acreditante_representante;
        this.vAcreditanteRepresentante.id_acreditante = item.id_acreditante;
        this.vAcreditanteRepresentante.estatus = 'A';

        this.idRepresentanteCargo = this.vAcreditanteRepresentante.cargo.id_catalogo;

        this.htmlDisabledRepresentante = true;
    }

    validaRepresentante(): boolean{
        if(this.vAcreditanteRepresentante.nombre_1 == ''){
            Swal.fire('Favor de capturar el primer nombre del representante', '', 'warning');
            return false;
        }
        if(this.vAcreditanteRepresentante.apellido_paterno == ''){
            Swal.fire('Favor de capturar el apellido paterno del representante', '', 'warning');
            return false;
        }
        if(this.idRepresentanteCargo <= 0){
            Swal.fire('Favor de capturar el cargo del representante', '', 'warning');
            return false;
        }

        return true;
    }

    //Filter Pais
    selectPais(e: any){
        this.idPais = e.option.value.id_pais;
        this.lEntidad = [];

        if(this.idPais > 0){
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._paisService.entidadConsulta(this.idPais, 0, '-').subscribe(dataEntidad => {
                
                if(dataEntidad.respuesta){
                    Swal.close();

                    dataEntidad.empresa.pais[0].entidad.forEach(element => {
                        this.lEntidad.push({id_pais: element.id_pais, id_entidad: element.id_entidad, nombre: element.nombre, codigo_entidad: element.codigo_entidad, abreviatura: element.abreviatura, municipio: []});
                    });
                    this.lEntidad = this.lEntidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                } else {
                    Swal.close();
                    Swal.fire('', 'No se encontraron datos en el catalogo de entidades registradas', 'warning');
                }
            });
        }
    }

    displayFnPais(option: IPais): string {
        if(option == undefined)
            return '';
        else
            return option.nombre;
    }

    filterPais(val: string): IPais[] {
        this.idPais = -1;
        this.idEntidad = -1;
        this.idMunicipio = -1;
        this.idLocalidad = -1;
        this.idColonia = -1;

        this.lEntidad = [];
        this.lMunicipio = [];
        this.lLocalidad = [];
        this.lColonia = [];

        this.vCodigoPostal = '';

        this.vFormGroup.get('controlEntidadFC')?.setValue('');
        this.vFormGroup.get('controlMunicipioFC')?.setValue('');
        this.vFormGroup.get('controlLocalidadFC')?.setValue('');
        this.vFormGroup.get('controlColoniaFC')?.setValue('');

        const formatVal = val.toString().toLowerCase();
        let valor = this.lPais.filter(pais => pais.nombre.toLocaleLowerCase().includes(formatVal));
        return valor;
    }

    //Filter Entidad
    selectEntidad(e: any){
        this.idEntidad = e.option.value.id_entidad;
        this.lMunicipio = [];

        if(this.idEntidad > 0){
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._paisService.municipioConsulta(this.idPais, this.idEntidad, 0, '-').subscribe(dataMunicipio => {
                
                if(dataMunicipio.respuesta){
                    Swal.close();

                    dataMunicipio.empresa.pais[0].entidad[0].municipio.forEach(element => {
                        this.lMunicipio.push({id_pais: element.id_pais, id_entidad: element.id_entidad, id_municipio: element.id_municipio, nombre: element.nombre
                            , codigo_municipio: element.codigo_municipio, localidad: []});
                    });
                    this.lMunicipio = this.lMunicipio.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                } else {
                    Swal.close();
                    Swal.fire('', 'No se encontraron datos en el catalogo de municipios registrados', 'warning');
                }
            });
        }
    }

    displayFnEntidad(option: IEntidad): string {
        if(option == undefined)
            return '';
        else
            return option.nombre;
    }

    filterEntidad(val: string): IEntidad[] {
        this.idEntidad = -1;
        this.idMunicipio = -1;
        this.idLocalidad = -1;
        this.idColonia = -1;

        this.lMunicipio = [];
        this.lLocalidad = [];
        this.lColonia = [];

        this.vCodigoPostal = '';

        this.vFormGroup.get('controlMunicipioFC')?.setValue('');
        this.vFormGroup.get('controlLocalidadFC')?.setValue('');
        this.vFormGroup.get('controlColoniaFC')?.setValue('');

        const formatVal = val.toString().toLowerCase();
        let valor = this.lEntidad.filter(entidad => entidad.nombre.toLocaleLowerCase().includes(formatVal));
        return valor;
    }

    //Filter Municipio
    selectMunicipio(e: any){
        this.idMunicipio = e.option.value.id_municipio;
        this.lLocalidad = [];

        if(this.idMunicipio > 0){
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._paisService.localidadConsulta(this.idPais, this.idEntidad, this.idMunicipio, 0, '-').subscribe(dataLocalidad => {
                
                if(dataLocalidad.respuesta){
                    Swal.close();

                    dataLocalidad.empresa.pais[0].entidad[0].municipio[0].localidad.forEach(element => {
                        this.lLocalidad.push({id_pais: element.id_pais, id_entidad: element.id_entidad, id_municipio: element.id_municipio, id_localidad: element.id_localidad
                            , nombre: element.nombre, codigo_localidad: element.codigo_localidad, colonia: []});
                    });
                    this.lLocalidad = this.lLocalidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                } else {
                    Swal.close();
                    Swal.fire('', 'No se encontraron datos en el catalogo de localidades registradas', 'warning');
                }
            });
        }
    }

    displayFnMunicipio(option: IMunicipio): string {
        if(option == undefined)
            return '';
        else
            return option.nombre;
    }

    filterMunicipio(val: string): IMunicipio[] {
        this.idMunicipio = -1;
        this.idLocalidad = -1;
        this.idColonia = -1;

        this.lLocalidad = [];
        this.lColonia = [];

        this.vCodigoPostal = '';

        this.vFormGroup.get('controlLocalidadFC')?.setValue('');
        this.vFormGroup.get('controlColoniaFC')?.setValue('');

        const formatVal = val.toString().toLowerCase();
        let valor = this.lMunicipio.filter(municipio => municipio.nombre.toLocaleLowerCase().includes(formatVal));
        return valor;
    }

    //Filter Localidad
    selectLocalidad(e: any){
        this.idLocalidad = e.option.value.id_localidad;
        this.lColonia = [];

        if(this.idLocalidad > 0){
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._paisService.coloniaConsulta(this.idPais, this.idEntidad, this.idMunicipio, this.idLocalidad, 0, '-', '-').subscribe(dataColonia => {
                
                if(dataColonia.respuesta){
                    Swal.close();

                    dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia.forEach(element => {
                        this.lColonia.push({id_pais: element.id_pais, nombre_pais: element.nombre_pais, id_entidad: element.id_entidad, nombre_entidad: element.nombre_entidad
                            , id_municipio: element.id_municipio, nombre_municipio: element.nombre_municipio, id_localidad: element.id_localidad, nombre_localidad: element.nombre_localidad
                            , id_colonia: element.id_colonia, nombre: element.nombre, codigo_colonia: element.codigo_colonia, codigo_postal: element.codigo_postal});
                    });
                    this.lColonia = this.lColonia.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                } else {
                    Swal.close();
                    Swal.fire('', 'No se encontraron datos en el catalogo de colonias registradas', 'warning');
                }
            });
        }
    }

    displayFnLocalidad(option: ILocalidad): string {
        if(option == undefined)
            return '';
        else
            return option.nombre;
    }

    filterLocalidad(val: string): ILocalidad[] {
        this.idLocalidad = -1;
        this.idColonia = -1;

        this.vCodigoPostal = '';

        this.vFormGroup.get('controlColoniaFC')?.setValue('');

        const formatVal = val.toString().toLowerCase();
        let valor = this.lLocalidad.filter(localidad => localidad.nombre.toLocaleLowerCase().includes(formatVal));
        return valor;
    }

    //Filter Colonia
    selectColonia(e: any){
        this.idColonia = e.option.value.id_colonia;
        this.vCodigoPostal = e.option.value.codigo_postal;
    }

    displayFnColonia(option: IColonia): string {
        if(option == undefined)
            return '';
        else
            return option.nombre;
    }

    filterColonia(val: string): IColonia[] {
        this.idColonia = -1;
        this.vCodigoPostal = '';

        const formatVal = val.toString().toLowerCase();
        let valor = this.lColonia.filter(colonia => colonia.nombre.toLocaleLowerCase().includes(formatVal));
        return valor;
    }

    buscarColonia(){
        if(this.vCodigoPostal.length == 5){
            Swal.fire({
                title: 'Procesando información',
                allowEscapeKey: false,
                allowOutsideClick: false
            })
            Swal.showLoading();

            this._paisService.coloniaConsulta(0, 0, 0, 0, 0, '-', this.vCodigoPostal).subscribe(dataColonia => {

                if(dataColonia.respuesta){

                    this.lEntidad = [];
                    this.lMunicipio = [];
                    this.lLocalidad = [];
                    this.lColonia = [];

                    dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia.forEach(element => {
                        this.lColonia.push({id_pais: element.id_pais, nombre_pais: element.nombre_pais, id_entidad: element.id_entidad, nombre_entidad: element.nombre_entidad
                            , id_municipio: element.id_municipio, nombre_municipio: element.nombre_municipio, id_localidad: element.id_localidad, nombre_localidad: element.nombre_localidad
                            , id_colonia: element.id_colonia, nombre: element.nombre, codigo_colonia: element.codigo_colonia, codigo_postal: element.codigo_postal});
                    });
                    this.lColonia = this.lColonia.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                    
                    let idPaisCP = this.lColonia[0].id_pais;
                    let idEntidadCP = this.lColonia[0].id_entidad;
                    let idMunicipioCP = this.lColonia[0].id_municipio;
                    let idLocalidadCP = this.lColonia[0].id_localidad;
                    let idColoniaCP = this.lColonia[0].id_colonia;
                    let codigoPostalCP = this.lColonia[0].codigo_postal;

                    let indexPais = this.lPais.findIndex(x => x.id_pais == idPaisCP);
                    let vPais: IPais = this.lPais[indexPais];
                    this.controlPais.setValue(vPais);

                    this._paisService.entidadConsulta(idPaisCP, 0, '-').subscribe(dataEntidad => {
                
                        if(dataEntidad.respuesta){
        
                            dataEntidad.empresa.pais[0].entidad.forEach(element => {
                                this.lEntidad.push({id_pais: element.id_pais, id_entidad: element.id_entidad, nombre: element.nombre, codigo_entidad: element.codigo_entidad, abreviatura: element.abreviatura, municipio: []});
                            });
                            this.lEntidad = this.lEntidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
        
                            let indexEntidad = this.lEntidad.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP);
                            let vEntidad: IEntidad = this.lEntidad[indexEntidad];
                            this.controlEntidad.setValue(vEntidad);

                            this._paisService.municipioConsulta(idPaisCP, idEntidadCP, 0, '-').subscribe(dataMunicipio => {
                
                                if(dataMunicipio.respuesta){
                
                                    dataMunicipio.empresa.pais[0].entidad[0].municipio.forEach(element => {
                                        this.lMunicipio.push({id_pais: element.id_pais, id_entidad: element.id_entidad, id_municipio: element.id_municipio, nombre: element.nombre
                                            , codigo_municipio: element.codigo_municipio, localidad: []});
                                    });
                                    this.lMunicipio = this.lMunicipio.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                                    let indexMunicipio = this.lMunicipio.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP && x.id_municipio == idMunicipioCP);
                                    let vMunicipio: IMunicipio = this.lMunicipio[indexMunicipio];
                                    this.controlMunicipio.setValue(vMunicipio);

                                    this._paisService.localidadConsulta(idPaisCP, idEntidadCP, idMunicipioCP, 0, '-').subscribe(dataLocalidad => {
                
                                        if(dataLocalidad.respuesta){
                        
                                            dataLocalidad.empresa.pais[0].entidad[0].municipio[0].localidad.forEach(element => {
                                                this.lLocalidad.push({id_pais: element.id_pais, id_entidad: element.id_entidad, id_municipio: element.id_municipio, id_localidad: element.id_localidad
                                                    , nombre: element.nombre, codigo_localidad: element.codigo_localidad, colonia: []});
                                            });
                                            this.lLocalidad = this.lLocalidad.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);

                                            let indexLocalidad = this.lLocalidad.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP && x.id_municipio == idMunicipioCP && x.id_localidad == idLocalidadCP);
                                            let vLocalidad: ILocalidad = this.lLocalidad[indexLocalidad];
                                            this.controlLocalidad.setValue(vLocalidad);

                                            this._paisService.coloniaConsulta(idPaisCP, idEntidadCP, idMunicipioCP, idLocalidadCP, 0, '-', '-').subscribe(dataColonia => {
                                                
                                                if(dataColonia.respuesta){
                                                    Swal.close();
                                
                                                    dataColonia.empresa.pais[0].entidad[0].municipio[0].localidad[0].colonia.forEach(element => {
                                                        this.lColonia.push({id_pais: element.id_pais, nombre_pais: element.nombre_pais, id_entidad: element.id_entidad, nombre_entidad: element.nombre_entidad
                                                            , id_municipio: element.id_municipio, nombre_municipio: element.nombre_municipio, id_localidad: element.id_localidad, nombre_localidad: element.nombre_localidad
                                                            , id_colonia: element.id_colonia, nombre: element.nombre, codigo_colonia: element.codigo_colonia, codigo_postal: element.codigo_postal});
                                                    });
                                                    this.lColonia = this.lColonia.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);
                                                    let indexColonia = this.lColonia.findIndex(x => x.id_pais == idPaisCP && x.id_entidad == idEntidadCP && x.id_municipio == idMunicipioCP && x.id_localidad == idLocalidadCP && x.id_colonia == idColoniaCP);
                                                    
                                                    let vColonia: IColonia = this.lColonia[indexColonia];                                                    
                                                    this.controlColonia.setValue(vColonia);
                                                    this.vCodigoPostal = codigoPostalCP;

                                                    this.idPais = idPaisCP;
                                                    this.idEntidad = idEntidadCP;
                                                    this.idMunicipio = idMunicipioCP;
                                                    this.idLocalidad = idLocalidadCP;
                                                    this.idColonia = idColoniaCP;
                                
                                                } else {
                                                    Swal.close();
                                                    Swal.fire('', 'No se encontraron datos en el catalogo de colonias registradas', 'warning');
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
                                            Swal.fire('', 'No se encontraron datos en el catalogo de localidades registradas', 'warning');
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
                                    Swal.fire('', 'No se encontraron datos en el catalogo de municipios registrados', 'warning');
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
                            Swal.fire('', 'No se encontraron datos en el catalogo de entidades registradas', 'warning');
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
                    Swal.fire('', 'No se encontraron datos en el catalogo de colonias registradas', 'warning');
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

    onChangeCodigoPostal(event: Event) {
        const valorInput = (event.target as HTMLInputElement).value;

        if(valorInput.length != 5){
            this.idPais = -1;
            this.idEntidad = -1;
            this.idMunicipio = -1;
            this.idLocalidad = -1;
            this.idColonia = -1;

            this.lEntidad = [];
            this.lMunicipio = [];
            this.lLocalidad = [];
            this.lColonia = [];

            //this.vCodigoPostal = '';

            this.vFormGroup.get('controlPaisFC')?.setValue('');
            this.vFormGroup.get('controlEntidadFC')?.setValue('');
            this.vFormGroup.get('controlMunicipioFC')?.setValue('');
            this.vFormGroup.get('controlLocalidadFC')?.setValue('');
            this.vFormGroup.get('controlColoniaFC')?.setValue('');
        }
    }
}