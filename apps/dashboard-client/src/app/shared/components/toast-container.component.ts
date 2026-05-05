import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ToastService } from "../services/toast.service";

@Component({
    selector: "timely-toast-container",
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2">
      @for (toast of toasts(); track toast.id) {
        <div
          class="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-in fade-in slide-in-from-right-4 duration-300"
          [ngClass]="{
            'bg-green-50 border-green-200 text-green-800': toast.type === 'success',
            'bg-red-50 border-red-200 text-red-800': toast.type === 'error',
            'bg-blue-50 border-blue-200 text-blue-800': toast.type === 'info',
            'bg-yellow-50 border-yellow-200 text-yellow-800': toast.type === 'warning'
          }"
        >
          <span
            class="material-icons-outlined text-xl"
            [ngClass]="{
              'text-green-600': toast.type === 'success',
              'text-red-600': toast.type === 'error',
              'text-blue-600': toast.type === 'info',
              'text-yellow-600': toast.type === 'warning'
            }"
          >
            {{
              toast.type === 'success'
                ? 'check_circle'
                : toast.type === 'error'
                  ? 'error'
                  : toast.type === 'warning'
                    ? 'warning'
                    : 'info'
            }}
          </span>
          <span class="flex-1">{{ toast.message }}</span>
          <button
            class="btn-icon hover:bg-opacity-20"
            (click)="toastService.remove(toast.id)"
          >
            <span class="material-icons-outlined">close</span>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
    readonly toastService = inject(ToastService);
    readonly toasts = this.toastService.toasts;
}
