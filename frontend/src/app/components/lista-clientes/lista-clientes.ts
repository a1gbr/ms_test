import { Component, signal, inject, OnInit } from "@angular/core";
import { DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { ClienteService, Cliente } from "../../services/cliente.service";
import { TopbarComponent } from "../topbar/topbar";
import { ToastService } from "../../services/toast.service";

@Component({
  selector: "app-lista-clientes",
  standalone: true,
  imports: [DatePipe, RouterLink, TopbarComponent],
  templateUrl: "./lista-clientes.html",
  styleUrl: "./lista-clientes.css",
})
export class ListaClientes implements OnInit {
  private clienteService = inject(ClienteService);
  private toastService = inject(ToastService);

  clientes = signal<Cliente[]>([]);
  carregando = signal(true);
  erro = signal("");
  filtroAtivo = signal<"ativos" | "todos" | "inativos">("ativos");

  ngOnInit() {
    this.carregarClientes();
  }

  carregarClientes() {
    this.carregando.set(true);
    this.erro.set("");

    this.clienteService.listar(this.filtroAtivo()).subscribe({
      next: (data) => {
        this.clientes.set(data);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set("Erro ao carregar clientes.");
        this.carregando.set(false);
        this.toastService.mostrar("Erro ao carregar clientes.", "error");
      },
    });
  }

  alterarFiltro(filtro: "ativos" | "todos" | "inativos") {
    this.filtroAtivo.set(filtro);
    this.carregarClientes();
  }

  inativar(id: number) {
    this.clienteService.inativar(id).subscribe({
      next: () => {
        this.toastService.mostrar("Cliente inativado com sucesso.", "success");
        this.carregarClientes();
      },
      error: () => {
        this.toastService.mostrar("Erro ao inativar cliente.", "error");
      },
    });
  }

  reativar(id: number) {
    this.clienteService.reativar(id).subscribe({
      next: () => {
        this.toastService.mostrar("Cliente reativado com sucesso.", "success");
        this.carregarClientes();
      },
      error: () => {
        this.toastService.mostrar("Erro ao reativar cliente.", "error");
      },
    });
  }
}
