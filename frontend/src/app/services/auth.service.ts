import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, map, catchError, of } from "rxjs";
import { environment } from "../../environments/environment";
import { resetRedirecionando } from "../interceptors/auth.interceptor";

@Injectable({ providedIn: "root" })
export class AuthService {
  private http = inject(HttpClient);
  private allAuthUrl = `${environment.apiUrl}/_allauth/app/v1/auth`;

  login(username: string, senha: string): Observable<boolean> {
    return this.http.post<any>(`${this.allAuthUrl}/login`, { username, password: senha }).pipe(
      map((resposta: any) => {
        const token = resposta?.meta?.session_token;
        if (token) {
          this.salvarToken(token);
          resetRedirecionando();
          return true;
        }
        return false;
      }),
    );
  }

  registrar(username: string, senha: string): Observable<any> {
    return this.http.post(`${this.allAuthUrl}/signup`, { username, password: senha });
  }

  logout(): Observable<any> {
    return this.http.delete(`${this.allAuthUrl}/session`).pipe(
      map(() => {
        this.limparToken();
        return true;
      }),
    );
  }

  verificarSessao(): Observable<boolean> {
    return this.http.get(`${this.allAuthUrl}/session`).pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }

  getToken(): string | null {
    return localStorage.getItem("session_token");
  }

  salvarToken(token: string): void {
    localStorage.setItem("session_token", token);
  }

  limparToken(): void {
    localStorage.removeItem("session_token");
    resetRedirecionando();
  }
}
