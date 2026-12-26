export class ParroquiaView {
  constructor() {
    this.agendaList = document.getElementById("agenda-list");
    this.reservasList = document.getElementById("reservas-list");
    this.catequesisList = document.getElementById("catequesis-list");
    this.historialEl = document.getElementById("historial-pagos");
    this.modalAbono = document.getElementById("modal-abono");
    this.modalReserva = document.getElementById("modal-reserva");
  }

  cambiarTab(tab) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.getElementById(`tab-${tab}`).classList.add("active");
    document.querySelector(`.nav-btn[data-tab="${tab}"]`).classList.add("active");
  }

  renderAgenda(bloques, reservas) {
    this.agendaList.innerHTML = bloques.map(h => {
      const items = reservas.filter(r => r.hora === h);
      const excl = items.find(i => i.exclusivo);
      if (excl) {
        return `<div class="slot locked">
          <div><div class="slot-time">${h}</div><div class="meta">🔒 ${excl.tipo}: ${excl.titular}</div></div>
          <span class="badge b-red">Ocupado</span>
        </div>`;
      }
      if (items.length > 0) {
        return `<div class="slot shared">
          <div><div class="slot-time">${h}</div><div class="meta">🕊️ Misa Comunitaria (${items.length} intención/es)</div></div>
          <span class="badge b-purple">Permite más</span>
        </div>`;
      }
      return `<div class="slot free">
        <div><div class="slot-time">${h}</div><div class="meta">Disponible para reservar</div></div>
        <span class="badge b-green">Libre</span>
      </div>`;
    }).join("");
  }

  _cardHTML(r, pagado) {
    const debe = r.costo - pagado;
    const badge = debe <= 0 ? `<span class="badge b-green">Pagado</span>`
      : pagado > 0 ? `<span class="badge b-amber">Debe S/ ${debe}</span>`
      : `<span class="badge b-red">Pendiente</span>`;
    const waMsg = encodeURIComponent(`Parroquia Cristo el Salvador: Confirmamos su registro (${r.tipo} - ${r.titular}). Total: S/ ${r.costo}. Pagado: S/ ${pagado}. Saldo pendiente: S/ ${Math.max(debe, 0)}.`);
    return `<div class="card">
      <div class="card-title"><span>${r.titular}</span>${badge}</div>
      <p class="meta"><strong>${r.tipo}</strong> · ${r.hora}${r.docs ? ` · ${r.docs}` : ""}</p>
      <p class="meta">Costo: S/ ${r.costo} | Pagado: <strong>S/ ${pagado}</strong> (${r.pagos.length} abono/s)</p>
      <div class="actions">
        ${debe > 0 ? `<button class="btn btn-primary btn-sm btn-abonar" data-id="${r.id}">+ Abonar</button>` : ""}
        <a class="btn btn-wa btn-sm" target="_blank" href="https://wa.me/51${r.tel}?text=${waMsg}">Enviar WhatsApp</a>
      </div>
    </div>`;
  }

  renderListas(reservas, catequesis, sumarPagosFn) {
    this.reservasList.innerHTML = reservas.map(r => this._cardHTML(r, sumarPagosFn(r))).join("");
    this.catequesisList.innerHTML = catequesis.map(r => this._cardHTML(r, sumarPagosFn(r))).join("");
  }

  renderCaja(resumen) {
    document.getElementById("kpi-total").innerText = `S/ ${resumen.total.toFixed(2)}`;
    document.getElementById("kpi-pendiente").innerText = `S/ ${resumen.pendiente.toFixed(2)}`;
    document.getElementById("kpi-efectivo").innerText = `S/ ${resumen.efectivo.toFixed(2)}`;
    document.getElementById("kpi-yape").innerText = `S/ ${resumen.digital.toFixed(2)}`;
    this.historialEl.innerHTML = resumen.historial.map(h =>
      `<p class="meta hist-row"><strong>S/ ${h.monto}</strong> (${h.metodo}) — ${h.titular}<span>${h.fecha}</span></p>`
    ).join("");
  }

  abrirModalAbono(r, saldo) {
    document.getElementById("abono-id").value = r.id;
    document.getElementById("abono-info").innerText = `${r.tipo}: ${r.titular} — Saldo pendiente: S/ ${saldo}`;
    document.getElementById("abono-monto").value = saldo;
    this.modalAbono.classList.add("open");
  }

  abrirModalReserva() {
    this.modalReserva.classList.add("open");
  }

  cerrarModales() {
    document.querySelectorAll(".modal-bg").forEach(m => m.classList.remove("open"));
  }
}
