import { createFileRoute } from "@tanstack/react-router";
import Impressum from "@/views/Impressum";

export const Route = createFileRoute("/impressum")({
  component: Impressum,
});
