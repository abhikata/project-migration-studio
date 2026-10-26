import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const AegisApp = lazy(() => import("@/aegis/AegisApp"));

const title = "Aegis Athlete | Burnout Prevention & Load AI";
const description =
  "AI-powered load management and burnout prevention for student-athletes: recovery scoring, cognitive load tracking and smart schedule de-loading.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Loading() {
  return <div className="min-h-screen bg-background" />;
}

function Index() {
  return (
    <ClientOnly fallback={<Loading />}>
      <Suspense fallback={<Loading />}>
        <AegisApp />
      </Suspense>
    </ClientOnly>
  );
}
