import { createFileRoute, redirect } from "@tanstack/react-router";

// The app has no sign-in page: opening the site goes straight to Home.
export const Route = createFileRoute("/")({
  beforeLoad: () => { throw redirect({ to: "/home", replace: true }); },
});
