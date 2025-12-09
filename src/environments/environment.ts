// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  id_empresa : 1,
  api_safi_login: 'http://datacredit.webredirect.org:81/api_safi_sura_login/',
  api_safi: 'http://datacredit.webredirect.org:82/api_safi_sura/',
  //api_safi_login: 'http://localhost:5000/api_safi_sura_login/',
  //api_safi: 'http://localhost:5000/api_safi_sura/',
  ws_catalogos_datalatam1: 'http://datacredit.webredirect.org/ws_catalogos_datalatam1/Service.asmx?wsdl',
  ws_reportes_datalatam1: 'http://datacredit.webredirect.org/ws_reportes_datalatam1/Service.asmx?wsdl',
  ws_reportes_data: '/ws_reportes_data/Service.asmx?wsdl',
  rpt_generado: 'http://localhost/RptGenerado_data/Default.aspx',
  php_service: 'http://localhost:80/reportes_safi/',
  dirExpedientes: 'assets/expedientes/',
  dirReportesTrimestral: 'assets/reportesTrimestral/',
  dirRegistroDeAcreditantes: 'assets/registroDeAcreditantes/',
  dirRegistroDeSuplementos: 'assets/registroDeSuplementos/',
  dirEstadosDeCuenta: 'assets/estadosDeCuenta/',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
