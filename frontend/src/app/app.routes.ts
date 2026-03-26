import { Routes } from "@angular/router";
import { authGuard } from "./guards/auth.guard";
import { LoginComponent } from "./components/login/login";
import { CadastroComponent } from "./components/cadastro/cadastro";
import { ListaClientes } from "./components/lista-clientes/lista-clientes";
import { FormClienteComponent } from "./components/form-cliente/form-cliente";

export const routes: Routes = [
  { path: "login", component: LoginComponent },
  { path: "cadastro", component: CadastroComponent },
  { path: "clientes", component: ListaClientes, canActivate: [authGuard] },
  { path: "clientes/novo", component: FormClienteComponent, canActivate: [authGuard] },
  { path: "clientes/:id/editar", component: FormClienteComponent, canActivate: [authGuard] },
  { path: "**", redirectTo: "clientes" },
];
