import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { ToastContainerComponent } from "./shared/components";

@Component({
  selector: "timely-root",
  standalone: true,
  imports: [RouterOutlet, ToastContainerComponent],
  templateUrl: "./app.component.html"
})
export class AppComponent { }
