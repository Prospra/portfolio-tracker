import type { Holding } from "@/domain/models";
import type { OnboardingFormValues } from "@/domain/validators/onboarding";

export interface OnboardingService {
  createHolding(input: OnboardingFormValues): Promise<Holding>;
}
