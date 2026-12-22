/**
 * Apps Script – Tablero de Presupuesto · O&M GPM
 * Pegar en Extensiones > Apps Script del Google Sheets de la base.
 * Implementar > Nueva implementación > Aplicación web
 *   Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario
 * Copiar la URL /exec en FUENTE.appsScriptUrl dentro de index.html.
 * Los grupos de centro de costo salen de la pestaña CECOS: cada uno tiene su pestaña con la bajada GR55.
 */
function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const leer = n => {
    const sh = ss.getSheetByName(n);
    return sh ? sh.getDataRange().getValues().map(r => r.map(c => c instanceof Date ? Utilities.formatDate(c, tz, 'yyyy-MM-dd') : c)) : [];
  };
  // De los planes solo se envía lo que usa el tablero
  const plan = n => {
    const f = leer(n); if (!f.length) return [];
    const h = f[0].map(c => String(c).trim().toUpperCase());
    const ix = ['SECTOR', 'CENTRO_COSTO', 'CUENTA', 'PERIODO', 'MONTO'].map(c => h.indexOf(c));
    return f.filter(r => r[ix[1]] !== '').map(r => ix.map(i => r[i]));
  };
  const out = { CECOS: leer('CECOS'), GR55: {}, SOLP: leer('SOLP'), OC: leer('OC'),
    PLAN_ORIGINAL: plan('Plan Original'), REV_AGOSTO: plan('Rev Agosto26'), generado: new Date().toISOString() };
  out.CECOS.slice(1).forEach(r => { const g = String(r[0]).trim(); if (g) out.GR55[g] = leer(g); });
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
