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

  listar(incluirTodos = false): Observable<Cliente[]> {
    const url = incluirTodos ? `${this.apiUrl}/?ativo=todos` : `${this.apiUrl}/`;
    return this.http.get<Cliente[]>(url);
  }

  inativar(id: number): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/${id}/inativar/`, {});
  }

  reativar(id: number): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/${id}/reativar/`, {});
  }
}
