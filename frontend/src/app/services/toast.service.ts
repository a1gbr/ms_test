import { Injectable, signal } from "@angular/core";

export type TipoToast = "success" | "error" | "info";

export interface Toast {
  id: number;
  mensagem: string;
  tipo: TipoToast;
  removendo: boolean;
}

@Injectable({ providedIn: "root" })
export class ToastService {
  toasts = signal<Toast[]>([]);
  private _proximoId = 0;

  mostrar(mensagem: string, tipo: TipoToast = "info") {
    if (!mensagem) return;

    const id = this._proximoId++;
    this.toasts.update((atual) => [...atual, { id, mensagem, tipo, removendo: false }]);

    setTimeout(() => this.remover(id), 4000);
  }

  remover(id: number) {
    this.toasts.update((atual) =>
      atual.map((t) => (t.id === id && !t.removendo ? { ...t, removendo: true } : t)),
    );
    setTimeout(() => {
      this.toasts.update((atual) => atual.filter((t) => t.id !== id));
    }, 200);
  }
}
