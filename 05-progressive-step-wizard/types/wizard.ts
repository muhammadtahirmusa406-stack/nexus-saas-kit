export interface WizardStepConfig {
  id: string;
  label: string;
  optional?: boolean;
}

export interface WizardItemOption {
  id: string;
  code: string;
  title: string;
  category: string;
  unitPrice: number;
  imageUrl?: string | null;
  metadata?: Record<string, unknown>;
}
