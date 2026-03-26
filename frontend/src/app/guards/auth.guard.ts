import { CanActivateFn } from "@angular/router";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { map, catchError, of } from "rxjs";
import { AuthService } from "../services/auth.service";

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = localStorage.getItem("session_token");
  if (!token) {
    return router.createUrlTree(["/login"]);
  }

  return authService.verificarSessao().pipe(
    map((valida) => valida || router.createUrlTree(["/login"])),
    catchError(() => of(router.createUrlTree(["/login"]))),
  );
};
