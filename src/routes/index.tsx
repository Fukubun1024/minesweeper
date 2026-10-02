import { createFileRoute } from "@tanstack/react-router";
import { PocketGame } from "@/components/pocket/PocketGame";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <PocketGame />;
}
