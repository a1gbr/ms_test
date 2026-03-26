import { Component, inject, signal } from "@angular/core";
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { HttpErrorResponse } from "@angular/common/http";
import { AuthService } from "../../services/auth.service";
import { ToastService } from "../../services/toast.service";

function validarSenhasIguais(control: AbstractControl): ValidationErrors | null {
  const senha = control.get("senha")?.value;
  const confirmar = control.get("confirmarSenha")?.value;
  if (!senha || !confirmar) return null;
  return senha === confirmar ? null : { senhasNaoConferem: true };
}

@Component({
  selector: "app-cadastro",
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: "./cadastro.html",
  styleUrl: "./cadastro.css",
})
export class CadastroComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  formulario = this.fb.group(
    {
      username: ["", Validators.required],
      senha: ["", Validators.required],
      confirmarSenha: ["", Validators.required],
    },
    { validators: validarSenhasIguais },
  );

  enviando = signal(false);
  formSubmetido = signal(false);
  senhaVisivel = signal(false);
  confirmarSenhaVisivel = signal(false);

  constructor() {
    this.formulario.get("username")?.valueChanges.subscribe(() => {
      const ctrl = this.formulario.get("username");
      if (ctrl?.hasError("backend")) {
        ctrl.setErrors(null);
      }
    });
    this.formulario.get("senha")?.valueChanges.subscribe(() => {
      const ctrl = this.formulario.get("senha");
      if (ctrl?.hasError("backend")) {
        ctrl.setErrors(null);
      }
    });
  }

  criarConta() {
    this.formSubmetido.set(true);
    if (this.formulario.invalid) return;

    this.enviando.set(true);
    this.formulario.disable();

    const { username, senha } = this.formulario.getRawValue();

    this.authService.registrar(username!, senha!).subscribe({
      next: () => {
        this.toastService.mostrar("Conta criada com sucesso. Faca login.", "success");
        this.router.navigate(["/login"]);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 400) {
          const erros = err.error?.errors;
          if (erros?.length) {
            this.mapearErrosBackend(erros);
          }
        } else {
          this.toastService.mostrar("Erro de conexao. Tente novamente.", "error");
        }
        this.enviando.set(false);
        this.formulario.enable();
      },
    });
  }

  private mapearErrosBackend(errors: Array<{ code: string; param: string; message: string }>) {
    const mapaParamParaCampo: Record<string, string> = {
      username: "username",
      password: "senha",
    };
    for (const erro of errors) {
      const campo = mapaParamParaCampo[erro.param];
      if (campo) {
        const mensagem =
          erro.param === "username"
            ? "Nome de usuario ja existe."
            : "Senha deve ter no minimo 8 caracteres.";
        this.formulario.get(campo)?.setErrors({ backend: mensagem });
      }
    }
  }
}
