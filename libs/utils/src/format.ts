export function formatMoney(amount: number, currency = "XOF"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(value: string | null): string {
  if (!value) {
    return "Non défini";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    TRIAL: "Essai",
    PENDING_PAYMENT: "Paiement en attente",
    ACTIVE: "Actif",
    PAST_DUE: "Paiement requis",
    GRACE_PERIOD: "Période de grâce",
    SUSPENDED: "Suspendu",
    CANCELLED: "Annulé",
    EXPIRED: "Expiré"
  };

  return labels[status] ?? status;
}
