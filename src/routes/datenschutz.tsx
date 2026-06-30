import { createFileRoute } from "@tanstack/react-router";
import Datenschutz from "@/views/Datenschutz";

export const Route = createFileRoute("/datenschutz")({
  component: Datenschutz,
});
