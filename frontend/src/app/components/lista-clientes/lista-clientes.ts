import { Component, signal, inject, OnInit } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ClienteService, Cliente } from "../../services/cliente.service";

@Component({
  selector: "app-lista-clientes",
  standalone: true,
  imports: [DatePipe],
  templateUrl: "./lista-clientes.html",
  styleUrl: "./lista-clientes.css",
})
export class ListaClientes implements OnInit {
  private clienteService = inject(ClienteService);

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
    const filtro = this.filtroAtivo();
    const incluirTodos = filtro === "todos" || filtro === "inativos";

    this.clienteService.listar(incluirTodos).subscribe({
      next: (data) => {
        if (filtro === "inativos") {
          this.clientes.set(data.filter((c) => !c.ativo));
        } else {
          this.clientes.set(data);
        }
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set("Erro ao carregar clientes. Verifique se o servidor esta rodando.");
        this.carregando.set(false);
      },
    });
  }

  alterarFiltro(filtro: "ativos" | "todos" | "inativos") {
    this.filtroAtivo.set(filtro);
    this.carregarClientes();
  }

  inativar(id: number) {
    this.clienteService.inativar(id).subscribe({
      next: () => this.carregarClientes(),
      error: () => this.erro.set("Erro ao carregar clientes. Verifique se o servidor esta rodando."),
    });
  }

  reativar(id: number) {
    this.clienteService.reativar(id).subscribe({
      next: () => this.carregarClientes(),
      error: () => this.erro.set("Erro ao carregar clientes. Verifique se o servidor esta rodando."),
    });
  }
}
