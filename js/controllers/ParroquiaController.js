export class ParroquiaController {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this._bindEvents();
    this.actualizarVista();
  }

  actualizarVista() {
    const reservas = this.model.obtenerPorCategoria("reserva");
    const catequesis = this.model.obtenerPorCategoria("catequesis");
    this.view.renderAgenda(this.model.bloques, reservas);
    this.view.renderListas(reservas, catequesis, r => this.model.sumarPagos(r));
    this.view.renderCaja(this.model.obtenerResumenCaja());
  }

  _bindEvents() {
    // Navegación inferior
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => this.view.cambiarTab(btn.dataset.tab));
    });

    // Delegación para botones "+ Abonar"
    document.body.addEventListener("click", e => {
      if (e.target.classList.contains("btn-abonar")) {
        const id = Number(e.target.dataset.id);
        const r = this.model.obtenerPorId(id);
        const saldo = r.costo - this.model.sumarPagos(r);
        this.view.abrirModalAbono(r, saldo);
      }
      if (e.target.classList.contains("btn-cerrar-modal")) {
        this.view.cerrarModales();
      }
    });

    // Modales y guardado
    document.getElementById("btn-nueva-reserva").addEventListener("click", () => this.view.abrirModalReserva());

    document.getElementById("btn-guardar-abono").addEventListener("click", () => {
      const id = Number(document.getElementById("abono-id").value);
      const monto = Number(document.getElementById("abono-monto").value);
      const metodo = document.getElementById("abono-metodo").value;
      if (this.model.agregarAbono(id, monto, metodo)) {
        this.view.cerrarModales();
        this.actualizarVista();
      }
    });

    document.getElementById("btn-guardar-reserva").addEventListener("click", () => {
      const res = this.model.agregarReserva({
        tipo: document.getElementById("res-tipo").value,
        titular: document.getElementById("res-titular").value.trim(),
        hora: document.getElementById("res-hora").value,
        costo: Number(document.getElementById("res-costo").value) || 0
      });
      if (!res.ok) return alert(`⚠️ ${res.error}`);
      this.view.cerrarModales();
      this.actualizarVista();
    });

    // Exportar CSV
    document.getElementById("btn-exportar-csv").addEventListener("click", () => {
      const blob = new Blob([this.model.generarCSV()], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "reporte_cristo_el_salvador.csv";
      a.click();
    });
  }
}
