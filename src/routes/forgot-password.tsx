import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthLayout } from "@/components/AuthLayout";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — NutriVision AI" },
      { name: "description", content: "Reset your NutriVision AI password." },
      { property: "og:title", content: "Reset password — NutriVision AI" },
      { property: "og:description", content: "Password recovery availability for NutriVision AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  return (
    <AuthLayout>
      <h2 className="text-center font-display text-3xl font-bold">Password recovery</h2>
      <p className="mt-6 text-center text-sm text-muted-foreground">Password recovery is not connected.</p>
      <p className="mt-6 text-center text-sm"><Link to="/" className="font-semibold text-primary hover:underline">Back to sign in</Link></p>
    </AuthLayout>
  );
}
