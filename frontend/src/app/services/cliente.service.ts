import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";

export interface Cliente {
  id: number;
  nome: string;
  email: string;
  tipo: string;
  ativo: boolean;
  criado_em: string;
}

@Injectable({ providedIn: "root" })
export class ClienteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/clientes`;

  listar(filtro: "ativos" | "todos" | "inativos" = "ativos"): Observable<Cliente[]> {
    const params = filtro === "ativos" ? "" : `?ativo=${filtro === "todos" ? "todos" : "false"}`;
    return this.http.get<Cliente[]>(`${this.apiUrl}/${params}`);
  }

  inativar(id: number): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/${id}/inativar/`, {});
  }

  reativar(id: number): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/${id}/reativar/`, {});
  }

  criar(dados: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/`, dados);
  }

  buscar(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.apiUrl}/${id}/`);
  }

  atualizar(id: number, dados: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.apiUrl}/${id}/`, dados);
  }
}
