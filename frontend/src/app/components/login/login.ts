import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { AuthService } from "../../services/auth.service";
import { ToastService } from "../../services/toast.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: "./login.html",
  styleUrl: "./login.css",
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  formulario = this.fb.group({
    username: ["", Validators.required],
    senha: ["", Validators.required],
  });

  enviando = signal(false);
  erroGeral = signal("");
  formSubmetido = signal(false);
  senhaVisivel = signal(false);

  entrar() {
    this.formSubmetido.set(true);

    if (this.formulario.invalid) {
      return;
    }

    this.enviando.set(true);
    this.erroGeral.set("");
    this.formulario.disable();

    const { username, senha } = this.formulario.getRawValue();

    this.authService.login(username!, senha!).subscribe({
      next: () => {
        this.toastService.mostrar("Login realizado com sucesso.", "success");
        this.router.navigate(["/clientes"]);
      },
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 400) {
          this.erroGeral.set("Usuario ou senha incorretos.");
        } else {
          this.toastService.mostrar("Erro de conexao. Tente novamente.", "error");
        }
        this.enviando.set(false);
        this.formulario.enable();
      },
    });
  }
}
