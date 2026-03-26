import { Component, signal, inject, OnInit } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";
import { ClienteService } from "../../services/cliente.service";
import { TopbarComponent } from "../topbar/topbar";
import { ToastService } from "../../services/toast.service";

@Component({
  selector: "app-form-cliente",
  standalone: true,
  imports: [TopbarComponent, ReactiveFormsModule, RouterLink],
  templateUrl: "./form-cliente.html",
  styleUrl: "./form-cliente.css",
})
export class FormClienteComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private clienteService = inject(ClienteService);
  private toastService = inject(ToastService);

  modoEdicao = signal(false);
  carregando = signal(false);
  salvando = signal(false);

  form = new FormGroup({
    nome: new FormControl("", [Validators.required]),
    email: new FormControl("", [Validators.required, Validators.email]),
    tipo: new FormControl("", [Validators.required]),
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get("id");
    if (id) {
      this.modoEdicao.set(true);
      this.carregando.set(true);
      this.clienteService.buscar(+id).subscribe({
        next: (cliente) => {
          this.form.patchValue(cliente);
          this.carregando.set(false);
        },
        error: () => {
          this.toastService.mostrar("Erro ao carregar cliente.", "error");
          this.router.navigate(["/clientes"]);
        },
      });
    }
  }

  salvar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.salvando.set(true);
    const raw = this.form.getRawValue();
    const dados: Partial<import("../../services/cliente.service").Cliente> = {
      nome: raw.nome ?? undefined,
      email: raw.email ?? undefined,
      tipo: raw.tipo ?? undefined,
    };
    const id = this.route.snapshot.paramMap.get("id");

    const operacao = this.modoEdicao()
      ? this.clienteService.atualizar(+id!, dados)
      : this.clienteService.criar(dados);

    operacao.subscribe({
      next: () => {
        const msg = this.modoEdicao()
          ? "Cliente atualizado com sucesso."
          : "Cliente criado com sucesso.";
        this.toastService.mostrar(msg, "success");
        this.router.navigate(["/clientes"]);
      },
      error: (err) => {
        this.salvando.set(false);
        if (err.status === 400 && err.error?.email) {
          this.form.get("email")!.setErrors({ duplicado: true });
        }
      },
    });
  }
}
