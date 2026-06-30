import { createFileRoute } from "@tanstack/react-router";
import Welcome from "@/views/Welcome";

export const Route = createFileRoute("/welcome")({
  component: Welcome,
});
