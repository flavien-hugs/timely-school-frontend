import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";

import { AuthSessionStore } from "@timely/auth";
import { StatusBadgeComponent } from "@timely/ui";
import { formatDate } from "@timely/utils";

interface Metric {
  label: string;
  value: string;
  hint: string;
  icon: string;
}

@Component({
  selector: "timely-dashboard-page",
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  templateUrl: "./dashboard.page.html"
})
export class DashboardPageComponent {
  readonly auth = inject(AuthSessionStore);

  readonly metrics: Metric[] = [
    { label: "Classes", value: "0", hint: "À configurer", icon: "meeting_room" },
    { label: "Enseignants", value: "0", hint: "À importer ou saisir", icon: "groups" },
    { label: "Matières", value: "0", hint: "Besoins pédagogiques", icon: "menu_book" },
    { label: "Générations", value: "0", hint: "Ce mois-ci", icon: "calendar_month" }
  ];

  readonly setupSteps = [
    { title: "Créer les classes", text: "Niveaux, séries, effectifs et salle principale." },
    { title: "Ajouter les enseignants", text: "Matières, disponibilités et volume horaire maximum." },
    { title: "Configurer les créneaux", text: "Jours ouvrables, pauses, durée des cours." },
    { title: "Définir les besoins", text: "Matière, enseignant, volume hebdomadaire et bloc souhaité." }
  ];

  get periodEnd(): string {
    return formatDate(this.auth.subscription()?.current_period_end ?? null);
  }
}
