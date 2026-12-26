const STORAGE_KEY = "cristo_el_salvador_mvc_v1";

export class ParroquiaModel {
  constructor() {
    this.bloques = ["09:00 a. m.", "11:00 a. m.", "04:00 p. m.", "06:00 p. m."];
    const guardado = localStorage.getItem(STORAGE_KEY);
    this.registros = guardado ? JSON.parse(guardado) : [
      { id: 1, categoria: "reserva", tipo: "Boda", exclusivo: true, titular: "Luis y María", hora: "04:00 p. m.", costo: 300, tel: "999111222", pagos: [{ monto: 100, metodo: "YAPE", fecha: "2026-12-10" }, { monto: 100, metodo: "EFECTIVO", fecha: "2026-12-20" }] },
      { id: 2, categoria: "reserva", tipo: "Misa Comunitaria", exclusivo: false, titular: "Difunto: Jorge Quispe", hora: "06:00 p. m.", costo: 30, tel: "999333444", pagos: [{ monto: 30, metodo: "EFECTIVO", fecha: "2026-12-25" }] },
      { id: 3, categoria: "reserva", tipo: "Bautizo", exclusivo: true, titular: "Mateo Flores", hora: "11:00 a. m.", costo: 120, tel: "999555666", pagos: [{ monto: 50, metodo: "PLIN", fecha: "2026-12-22" }] },
      { id: 4, categoria: "catequesis", tipo: "Primera Comunión", exclusivo: false, titular: "Sofía Mendoza", hora: "Sáb 9:00 a. m.", costo: 180, docs: "Partida OK", tel: "999777888", pagos: [{ monto: 80, metodo: "YAPE", fecha: "2026-11-15" }] },
      { id: 5, categoria: "catequesis", tipo: "Confirmación", exclusivo: false, titular: "Diego Paredes", hora: "Dom 4:00 p. m.", costo: 200, docs: "Falta partida", tel: "999000111", pagos: [] }
    ];
  }

  _persistir() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.registros));
  }

  sumarPagos(registro) {
    return registro.pagos.reduce((acc, p) => acc + p.monto, 0);
  }

  obtenerPorId(id) {
    return this.registros.find(r => r.id === id);
  }

  obtenerPorCategoria(categoria) {
    return this.registros.filter(r => r.categoria === categoria);
  }

  agregarAbono(id, monto, metodo) {
    const r = this.obtenerPorId(id);
    if (!r || monto <= 0) return false;
    r.pagos.push({ monto, metodo, fecha: new Date().toISOString().slice(0, 10) });
    this._persistir();
    return true;
  }

  agregarReserva({ tipo, titular, hora, costo }) {
    const exclusivo = tipo !== "Misa Comunitaria";
    const choque = this.registros.find(r => r.categoria === "reserva" && r.hora === hora && r.exclusivo);
    if (exclusivo && choque) {
      return { ok: false, error: `Cruce de horario: A las ${hora} ya está reservado para "${choque.tipo}: ${choque.titular}".` };
    }
    this.registros.push({ id: Date.now(), categoria: "reserva", tipo, exclusivo, titular, hora, costo, tel: "999000000", pagos: [] });
    this._persistir();
    return { ok: true };
  }

  obtenerResumenCaja() {
    let total = 0, pendiente = 0, efectivo = 0, digital = 0;
    const historial = [];
    this.registros.forEach(r => {
      const pagado = this.sumarPagos(r);
      total += pagado;
      pendiente += Math.max(r.costo - pagado, 0);
      r.pagos.forEach(ab => {
        if (ab.metodo === "EFECTIVO") efectivo += ab.monto; else digital += ab.monto;
        historial.push({ ...ab, titular: r.titular, tipo: r.tipo });
      });
    });
    return { total, pendiente, efectivo, digital, historial };
  }

  generarCSV() {
    let csv = "Fecha,Tipo,Titular,Metodo,Monto\n";
    this.registros.forEach(r => r.pagos.forEach(p => {
      csv += `${p.fecha},${r.tipo},${r.titular},${p.metodo},${p.monto}\n`;
    }));
    return csv;
  }
}
