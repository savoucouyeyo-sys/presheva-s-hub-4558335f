import { createFileRoute } from "@tanstack/react-router";
import Agb from "@/views/Agb";

export const Route = createFileRoute("/agb")({
  component: Agb,
});
