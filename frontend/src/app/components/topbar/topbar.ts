import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { ToastService } from "../../services/toast.service";

@Component({
  selector: "app-topbar",
  standalone: true,
  templateUrl: "./topbar.html",
  styleUrl: "./topbar.css",
})
export class TopbarComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  sair() {
    this.authService.logout().subscribe({
      next: () => {
        this.toastService.mostrar("Voce saiu da conta.", "info");
        this.router.navigate(["/login"]);
      },
      error: () => {
        this.authService.limparToken();
        this.toastService.mostrar("Voce saiu da conta.", "info");
        this.router.navigate(["/login"]);
      },
    });
  }
}
