import { HttpInterceptorFn, HttpErrorResponse } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";
import { ToastService } from "../services/toast.service";

let _redirecionando = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toastService = inject(ToastService);

  const token = localStorage.getItem("session_token");
  const isAuthEndpoint = req.url.includes("/auth/login") || req.url.includes("/auth/signup");
  const reqAutenticado = token && !isAuthEndpoint
    ? req.clone({ setHeaders: { "X-Session-Token": token } })
    : req;

  return next(reqAutenticado).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 410) {
        localStorage.removeItem("session_token");
      }
      if (erro.status === 401) {
        const isAuthCheck = req.url.includes("/_allauth/");
        const urlAtual = router.url;
        if (
          !isAuthCheck &&
          !urlAtual.startsWith("/login") &&
          !urlAtual.startsWith("/cadastro") &&
          !_redirecionando
        ) {
          _redirecionando = true;
          toastService.mostrar("Sessao expirada. Faca login novamente.", "info");
          localStorage.removeItem("session_token");
          router.navigate(["/login"]);
        }
      }
      return throwError(() => erro);
    }),
  );
};

export function resetRedirecionando() {
  _redirecionando = false;
}
