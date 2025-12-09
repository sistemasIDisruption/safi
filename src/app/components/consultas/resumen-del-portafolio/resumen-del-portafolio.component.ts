import { Component, ElementRef, HostListener, OnInit, ViewChild } from "@angular/core";
import { Subject } from "rxjs";
import { IIndicadores } from "src/app/interfaces/indicadores.interface";
import { Ws_ReportesDatalatam1Service } from "src/app/services/SOAP/ws_reportes_datalatam1.service";
import Swal from "sweetalert2";
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { Ws_CatalogosService } from "src/app/services/SOAP/ws_catalogos.service";
import { IGraficas } from "src/app/interfaces/graficas.interface";
import { IUsuario } from "src/app/interfaces/usuario.interface";
import { UsuarioService } from "src/app/services/usuario.service";
import { LegendPosition } from '@swimlane/ngx-charts'; // Asegúrate de importar desde el módulo correcto

interface IData {
    name: string,
    value: number
}

interface IDatos {
    moneda: string,
    datos: IData[],
}

interface IMonedaSoap {
    codigo: string,
    nombre: string,
    cdgem: string,
    papelmoneda: string,
    credito: string
}

@Component({
    selector: 'app-resumen-del-portafolio',
    templateUrl:  './resumen-del-portafolio.component.html',
    styleUrls: ['./resumen-del-portafolio.component.scss']
})
export class ResumenDelPortafolioComponent implements OnInit{
    
    @ViewChild('topElement') topElement!: ElementRef;
    
    view!: [number, number];
    sidenavWidth = 230;  // Ancho del sidenav en píxeles
    breakpointWidth = 800; // Ancho de la ventana donde se oculta el sidenav
    update$: Subject<any> = new Subject();

    vIndicadores: IIndicadores;
    lIndicadores: IIndicadores[] = [];
    lData: IData [] = [];
    lDatos: IDatos [] = [];
    vDatos: IDatos;

    lGrafica1: IGraficas[] = [];
    lDatosGrafica1: IData[] = [];

    lGrafica2: IGraficas[] = [];
    lDatosGrafica2: IData[] = [];

    lGrafica3: IGraficas[] = [];
    lDatosGrafica3: IData[] = [];

    lGrafica4: IGraficas[] = [];
    lDatosGrafica4: IData[] = [];

    lGrafica5: IGraficas[] = [];
    lDatosGrafica5: IData[] = [];

    lGrafica6: IGraficas[] = [];
    lDatosGrafica6: IData[] = [];

    lMoneda: IMonedaSoap[] = [];
    codigoMoneda: string = '';

    vUsuario$: IUsuario;

    colorScheme: Color = {
        name: 'custom',
        selectable: true,
        group: ScaleType.Ordinal,
        domain: ['#A10A28', '#A10A28', '#C7B42C', '#AAAAAA']
      };

    // options
    cardColor: string = '#ffffff';

    // options
    gradient: boolean = true;
    showLegend: boolean = true;
    showLabels: boolean = true;
    isDoughnut: boolean = false;
    legendTitle: string = '';
    legendPosition: LegendPosition = LegendPosition.Right;

    constructor(private _ws_reportes_datalatam1: Ws_ReportesDatalatam1Service,
                private _wsCatalogosService: Ws_CatalogosService,
                private _usuarioService: UsuarioService, ) {

        this.vUsuario$ = this._usuarioService.inicializaUsuario();
        this._usuarioService.currentUsuario.subscribe(dUsuario => this.vUsuario$ = dUsuario);

        this.vIndicadores = _ws_reportes_datalatam1.inicializaIndicadores();
        this.vDatos = this.inicializaDatos();

        Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
        })
        Swal.showLoading();
        this.buscarIndicadores('').then(() => {
            return this.buscarGraficas('1');
        }).then(() => {
            return this.buscarGraficas('2');
        }).then(() => {
            return this.buscarGraficas('3');
        }).then(() => {
            return this.buscarGraficas('4');
        }).then(() => {
            return this.buscarGraficas('5');
          }).then(() => {
            return this.buscarGraficas('6');
        }).then(() => {
          Swal.close();
        }).catch(error => {
            Swal.fire('', error, 'warning');
        });
    }

  buscarIndicadores(moneda: string): Promise<void> {
    return new Promise((resolve, reject) => {
  
      this.lIndicadores = [];
      this.lData = [];
      this.lDatos = [];

      this._ws_reportes_datalatam1.getRepIndicadores(moneda).subscribe(resultado => {
          
          if(resultado != "") {
              let table = resultado['NewDataSet'];
              if(table != ""){
                  let array: [] = table['Table'];

                  array.forEach(element => {
                      let indicador: IIndicadores = this._ws_reportes_datalatam1.inicializaIndicadores();

                      indicador.cdgmo = element['CDGMO'] != undefined? element['CDGMO'][0]: '';
                      indicador.moneda = element['MONEDA'] != undefined? element['MONEDA'][0]: '';
                      indicador.devengo = element['DEVENGO'] != undefined? Number(element['DEVENGO'][0]): 0;
                      indicador.indice_morosidad = element['INDICE_MOROSIDAD'] != undefined? Number(element['INDICE_MOROSIDAD'][0]): 0;
                      indicador.monto_invertido = element['MONTO_INVERTIDO'] != undefined? Number(element['MONTO_INVERTIDO'][0]): 0;
                      indicador.pagado_capital = element['PAGADO_CAPITAL'] != undefined? Number(element['PAGADO_CAPITAL'][0]): 0;
                      indicador.pagado_interes = element['PAGADO_INTERES'] != undefined? Number(element['PAGADO_INTERES'][0]): 0;
                      indicador.saldo_capital = element['SALDO_CAPITAL'] != undefined? Number(element['SALDO_CAPITAL'][0]): 0;

                      this.lIndicadores.push(indicador);
                  });
                  
                  if(this.lIndicadores.length > 0) {
                      this.lIndicadores.forEach(element => {
                          this.vDatos = this.inicializaDatos();
                          this.vDatos.moneda = element.moneda;
                          this.vDatos.datos.push({name: 'Monto invertido', value: element.monto_invertido});
                          this.vDatos.datos.push({name: 'Saldo capital', value: element.saldo_capital});
                          this.vDatos.datos.push({name: 'Devengo', value: element.devengo});
                          this.vDatos.datos.push({name: 'Pagado capital', value: element.pagado_capital});
                          this.vDatos.datos.push({name: 'Pagado interes', value: element.pagado_interes});
                          this.vDatos.datos.push({name: 'Indice morosidad', value: element.indice_morosidad});

                          this.lDatos.push(this.vDatos);
                      });

                      this.lDatos = [...this.lDatos];
                  } else {
                      reject('No se encontró información relacionada a los criterios de búsqueda');   
                  }
                  resolve();
                  
              } else {
                  reject('No se encontró información relacionada a los criterios de búsqueda');
              }
          } else {
              reject('No se encontró información relacionada a los criterios de búsqueda');
          }
      });
    });
  }

  buscarGraficas(tipo: string): Promise<void> {
      return new Promise((resolve, reject) => {
        if (tipo == '1') this.lGrafica1 = [];
        else if (tipo == '2') this.lGrafica2 = [];
        else if (tipo == '3') this.lGrafica3 = [];
        else if (tipo == '4') this.lGrafica4 = [];
        else if (tipo == '5') this.lGrafica5 = [];
        else if (tipo == '6') this.lGrafica6 = [];
    
        this._ws_reportes_datalatam1.getRepGraficas(tipo, this.vUsuario$.usuario).subscribe({
          next: (resultado) => {
            if (resultado != "") {
              let table = resultado['NewDataSet'];
              if (table != "") {
                let array: [] = table['Table'];
    
                array.forEach(element => {
                  let grafica: IGraficas = this._ws_reportes_datalatam1.inicializaGraficas();
    
                  grafica.cdgem = element['CDGEM'] != undefined ? element['CDGEM'][0] : '';
                  grafica.serie = element['SERIE'] != undefined ? element['SERIE'][0] : '';
                  grafica.valor = element['VALOR'] != undefined ? Number(element['VALOR'][0]) : 0;
                  grafica.cdgpe = element['CDGPE'] != undefined ? element['CDGPE'][0] : '';
                  grafica.tipo = element['TIPO'] != undefined ? Number(element['TIPO'][0]) : 0;
    
                  if (tipo == '1') this.lGrafica1.push(grafica);
                  else if (tipo == '2') this.lGrafica2.push(grafica);
                  else if (tipo == '3') this.lGrafica3.push(grafica);
                  else if (tipo == '4') this.lGrafica4.push(grafica);
                  else if (tipo == '5') this.lGrafica5.push(grafica);
                  else if (tipo == '6') this.lGrafica6.push(grafica);
                });
    
                if (tipo == '1') {
                  if (this.lGrafica1.length > 0) {
                    this.lGrafica1.forEach(element => {
                      this.lDatosGrafica1.push({ name: element.serie, value: element.valor });
                    });
    
                    this.lDatosGrafica1 = [...this.lDatosGrafica1];      
                  } else {
                    reject('No se encontró información relacionada a los criterios de búsqueda');
                  }
                } else if (tipo == '2') {
                  if (this.lGrafica2.length > 0) {
                    this.lGrafica2.forEach(element => {
                      this.lDatosGrafica2.push({ name: element.serie, value: element.valor });
                    });
    
                    this.lDatosGrafica2 = [...this.lDatosGrafica2];      
                  } else {
                    reject('No se encontró información relacionada a los criterios de búsqueda');
                  }
                } else if (tipo == '3') {
                  if (this.lGrafica3.length > 0) {
                    this.lGrafica3.forEach(element => {
                      this.lDatosGrafica3.push({ name: element.serie, value: element.valor });
                    });
    
                    this.lDatosGrafica3 = [...this.lDatosGrafica3];      
                  } else {
                    reject('No se encontró información relacionada a los criterios de búsqueda');
                  }
                  } else if (tipo == '4') {
                  if (this.lGrafica4.length > 0) {
                    this.lGrafica4.forEach(element => {
                      this.lDatosGrafica4.push({ name: element.serie, value: element.valor });
                    });
    
                    this.lDatosGrafica4 = [...this.lDatosGrafica4];      
                  } else {
                    reject('No se encontró información relacionada a los criterios de búsqueda');
                  }
                  } else if (tipo == '5') {
                  if (this.lGrafica5.length > 0) {
                    this.lGrafica5.forEach(element => {
                      this.lDatosGrafica5.push({ name: element.serie, value: element.valor });
                    });
    
                    this.lDatosGrafica5 = [...this.lDatosGrafica5];      
                  } else {
                    reject('No se encontró información relacionada a los criterios de búsqueda');
                  }
                  } else if (tipo == '6') {
                  if (this.lGrafica6.length > 0) {
                    this.lGrafica6.forEach(element => {
                      this.lDatosGrafica6.push({ name: element.serie, value: element.valor });
                    });
    
                    this.lDatosGrafica6 = [...this.lDatosGrafica6];      
                  } else {
                    reject('No se encontró información relacionada a los criterios de búsqueda');
                  }
                  } 
                resolve();
              } else {
                reject('No se encontró información relacionada a los criterios de búsqueda');
              }
            } else {
              reject('No se encontró información relacionada a los criterios de búsqueda');
            }
          },
          error: (error) => {
            reject(error);
          }
        });
      });
  }
      
    onSelect2(data : any): void {
        console.log('Item clicked', JSON.parse(JSON.stringify(data)));
    }

    onActivate(data : any): void {
        console.log('Activate', JSON.parse(JSON.stringify(data)));
    }

    onDeactivate(data : any): void {
        console.log('Deactivate', JSON.parse(JSON.stringify(data)));
    }

    ngOnInit(): void {
        setTimeout(() => this.topElement.nativeElement.scrollIntoView({ behavior: 'smooth' }));

        this.setViewDimensions();

        let operacion: number = 14;
        let parametros: string[] = [];

        Swal.fire({
            title: 'Procesando información',
            allowEscapeKey: false,
            allowOutsideClick: false
        })
        Swal.showLoading();
        this._wsCatalogosService.catalogoGeneral(operacion, parametros).subscribe(resultado => {
            if(resultado != "") {
                let table = resultado['NewDataSet'];
                if(table != ""){
                    let array: [] = table['Table'];

                    array.forEach(element => {
                        let moneda: IMonedaSoap = this.inicializaMoneda();

                        moneda.codigo = element['CODIGO'] != undefined? element['CODIGO'][0]: '';
                        moneda.nombre = element['NOMBRE'] != undefined? element['NOMBRE'][0]: '';
                        moneda.cdgem = element['CDGEM'] != undefined? element['CDGEM'][0]: '';
                        moneda.papelmoneda = element['PAPELMONEDA'] != undefined? element['PAPELMONEDA'][0]: '';
                        moneda.credito = element['CREDITO'] != undefined? element['CREDITO'][0]: '';

                        this.lMoneda.push(moneda);
                    });

                    if(this.lMoneda.length > 0) {
                        this.lMoneda = this.lMoneda.sort((a, b) => (a['nombre'] > b['nombre']) ? 1 : -1);;
                        this.lMoneda.unshift({codigo: '', nombre: 'TODOS', cdgem: '', papelmoneda: '', credito: ''});
                        this.codigoMoneda = '';
                    }
                    
                    Swal.close();
                    
                } else {
                    Swal.fire('', 'No se encontro información rrelacionada a los criterios de búsqueda', 'warning');
                }
            } else {
                Swal.fire('', 'No se encontro información rrelacionada a los criterios de búsqueda', 'warning');
            }
        });
    }

    onSelect1(event: any) {
        console.log(event);
    }

    onSelect3(data: any): void {
        console.log('Item clicked', JSON.parse(JSON.stringify(data)));
    }

    onActivate3(data: any): void {
        console.log('Activate', JSON.parse(JSON.stringify(data)));
    }

    onDeactivate3(data: any): void {
        console.log('Deactivate', JSON.parse(JSON.stringify(data)));
    }

    inicializaData(): IData {
        let data: IData = {
            name: '',
            value: 0
        }

        return data;
    }

    inicializaDatos(): IDatos {
        let datos: IDatos = {
            moneda: '',
            datos: []
        }

        return datos;
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
      this.setViewDimensions();
    }
  
    setViewDimensions(): void {
      const widthPercentage = 0.45;  // 80% del ancho disponible
      const heightPercentage = 0.3; // 50% de la altura disponible
      let availableWidth = window.innerWidth;
      let availableHeight = window.innerHeight;

      // Si el ancho de la ventana es mayor o igual al breakpoint, se incluye el ancho del sidenav
      if (availableWidth >= this.breakpointWidth) {
        availableWidth -= this.sidenavWidth;
      }
  
      const widthPixels = availableWidth * widthPercentage;
      const heightPixels = availableHeight * heightPercentage;
      //const heightPixels = 300;     // Altura fija en píxeles
      this.view = [widthPixels, heightPixels];
    }

    inicializaMoneda():IMonedaSoap {
        let moneda: IMonedaSoap = {
            codigo: '',
            nombre: '',
            cdgem: '',
            papelmoneda: '',
            credito: ''
        };

        return moneda;
    }

    seleccionaMoenda(event: any){
        Swal.fire({
          title: 'Procesando información',
          allowEscapeKey: false,
          allowOutsideClick: false
        })
        Swal.showLoading();
        this.buscarIndicadores(event.value).then(() => {
          Swal.close();
        }).catch(error => {
            Swal.fire('', error, 'warning');
        });
    }
}