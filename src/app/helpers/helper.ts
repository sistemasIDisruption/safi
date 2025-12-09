import { MatPaginatorIntl } from "@angular/material/paginator";
import { TuiThemeNightComponent } from "@taiga-ui/core";

export class Helper {

    static getDiaHabil(fecha: Date): Date {
        let date: Date = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
        
        let dia = fecha.getDay();

        if(dia == 1)
            date.setDate(date.getDate() -2);
        if(dia == 0)
            date.setDate(date.getDate() -2);
        else 
            date.setDate(date.getDate() -1);

        return date;
    }

    static convertDate(fecha: string): Date {
        let anio = fecha.substring(6, 10).toString();
        let mes = fecha.substring(3, 5).toString();
        let dia = fecha.substring(0, 2).toString();

        let date: Date = new Date(Number(anio), Number(mes) - 1, Number(dia));

        return date;
    }

    static cargaListaAnio(inicial: boolean): any[]{
        interface IAnio {
            codigo: string,
            descripcion: string
        }

        let item: IAnio;
        let vLista: IAnio[] = [];
        
        if(inicial){
            item = { codigo: '0', descripcion: 'SELECCIONAR' };
            vLista.push(item);
        }

        let inicio: number = 2023;
        let limite: number = new Date().getFullYear();

        while (inicio <= limite){
            item = { codigo: inicio.toString(), descripcion: inicio.toString() };
            vLista.push(item);

            inicio++;
        } 

        return vLista;
    }

    static cargaListaMes(inicial: boolean, anio:number): any [] {
        interface IMes {
            codigo: string,
            descripcion: string,
        }

        let item: IMes;
        let vLista: IMes[] = []; 

        if(inicial){
            item = { codigo: '0', descripcion: 'SELECCIONAR' };
            vLista.push(item);
        }

        if(anio == 0){
            return vLista;
        }
        if(anio == 2023){
            item = { codigo: "9", descripcion: "Septiembre" };
            vLista.push(item);
            item = { codigo: "10", descripcion: "Octubre" };
            vLista.push(item);
            item = { codigo: "11", descripcion: "Noviembre" };
            vLista.push(item);
            item = { codigo: "12", descripcion: "Diciembre" };
            vLista.push(item);
        } else {
            item = { codigo: "1", descripcion: "Enero" };
            vLista.push(item);
            item = { codigo: "2", descripcion: "Febrero" };
            vLista.push(item);
            item = { codigo: "3", descripcion: "Marzo" };
            vLista.push(item);
            item = { codigo: "4", descripcion: "Abril" };
            vLista.push(item);
            item = { codigo: "5", descripcion: "Mayo" };
            vLista.push(item);
            item = { codigo: "6", descripcion: "Junio" };
            vLista.push(item);
            item = { codigo: "7", descripcion: "Julio" };
            vLista.push(item);
            item = { codigo: "8", descripcion: "Agosto" };
            vLista.push(item);
            item = { codigo: "9", descripcion: "Septiembre" };
            vLista.push(item);
            item = { codigo: "10", descripcion: "Octubre" };
            vLista.push(item);
            item = { codigo: "11", descripcion: "Noviembre" };
            vLista.push(item);
            item = { codigo: "12", descripcion: "Diciembre" };
            vLista.push(item);
        }

        return vLista;
    }

    static cargaListaTrimestre(inicial: boolean, anio:number): any[]{
        interface ITrimestre {
            codigo: string,
            descripcion: string
        }

        let item: ITrimestre;
        let vLista: ITrimestre[] = [];
        
        if(inicial){
            item = { codigo: '0', descripcion: 'SELECCIONAR' };
            vLista.push(item);
        }

        if(anio == 0){
            return vLista;
        }
        if(anio == 2023){
            item = { codigo: "4", descripcion: "Cuarto trimestre" };
            vLista.push(item);    
        } else {

            let anioActual: number = new Date().getFullYear();

            if(anioActual > anio ){
                item = { codigo: "1", descripcion: "Primer trimestre" };
                vLista.push(item);
                item = { codigo: "2", descripcion: "Segundo trimestre" };
                vLista.push(item);
                item = { codigo: "3", descripcion: "Tercer trimestre" };
                vLista.push(item);
                item = { codigo: "4", descripcion: "Cuarto trimestre" };
                vLista.push(item);
            } else {
                let mes: number = new Date().getMonth();

                if(mes >= 2){
                    item = { codigo: "1", descripcion: "Primer trimestre" };
                    vLista.push(item);
                }
                
                if(mes >= 5){
                    item = { codigo: "2", descripcion: "Segundo trimestre" };
                    vLista.push(item);
                }
    
                if(mes >= 8){
                    item = { codigo: "3", descripcion: "Tercer trimestre" };
                    vLista.push(item);
                }
                
                if(mes >= 11){
                    item = { codigo: "4", descripcion: "Cuarto trimestre" };
                    vLista.push(item);
                }
            }
        }

        return vLista;
    }
}

export function customMatPaginatorInitl(){
    const matPaginatorIntl: MatPaginatorIntl = new MatPaginatorIntl();

    matPaginatorIntl.itemsPerPageLabel = 'Filas por página';
    matPaginatorIntl.lastPageLabel = 'final';
    matPaginatorIntl.nextPageLabel = 'siguiente';
    matPaginatorIntl.firstPageLabel = 'inicio';
    matPaginatorIntl.previousPageLabel = 'anterior';
    matPaginatorIntl.getRangeLabel = (
        page: number,
        pageSize: number,
        length: number
    ) => {
        if(length == 0 || pageSize == 0) {
            return `0 de ${length}`;
        }
        length = Math.max(length, 0);
        const startIndex = page * pageSize;
        const endIndex =
            startIndex < length
            ? Math.min(startIndex + pageSize, length)
            : startIndex + pageSize;
        return `${startIndex + 1} a ${endIndex} de ${length}`;
    };    
    
    return matPaginatorIntl;
}