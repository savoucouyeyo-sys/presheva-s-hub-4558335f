import { createFileRoute } from "@tanstack/react-router";
import AdminLeads from "@/views/AdminLeads";

export const Route = createFileRoute("/leadsmyonedm")({
  component: AdminLeads,
});
