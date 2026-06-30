import { createFileRoute } from "@tanstack/react-router";
import Onboarding from "@/views/Onboarding";

export const Route = createFileRoute("/onboarding")({
  ssr: false,
  component: Onboarding,
});
