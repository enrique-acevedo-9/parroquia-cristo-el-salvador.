import { ParroquiaModel } from "./models/ParroquiaModel.js";
import { ParroquiaView } from "./views/ParroquiaView.js";
import { ParroquiaController } from "./controllers/ParroquiaController.js";

new ParroquiaController(new ParroquiaModel(), new ParroquiaView());

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");
const toggle = document.getElementById("menu-toggle");
const pageTitle = document.getElementById("page-title");

const titulos = {
  agenda: "Agenda y Horarios",
  reservas: "Reservas y Pagos",
  catequesis: "Catequesis",
  reportes: "Caja y Reportes"
};

toggle?.addEventListener("click", () => {
  sidebar.classList.toggle("open");
  overlay.classList.toggle("open");
});

overlay?.addEventListener("click", () => {
  sidebar.classList.remove("open");
  overlay.classList.remove("open");
});

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    pageTitle.textContent = titulos[btn.dataset.tab] || "Panel Administrativo";
    sidebar.classList.remove("open");
    overlay.classList.remove("open");
  });
});
