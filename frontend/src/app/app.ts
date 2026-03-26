import { Component } from "@angular/core";
import { ListaClientes } from "./components/lista-clientes/lista-clientes";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ListaClientes],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {}
