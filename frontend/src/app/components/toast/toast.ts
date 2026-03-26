import { Component, ChangeDetectionStrategy, inject } from "@angular/core";
import { ToastService } from "../../services/toast.service";

@Component({
  selector: "app-toast",
  standalone: true,
  templateUrl: "./toast.html",
  styleUrl: "./toast.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent {
  toastService = inject(ToastService);
}
