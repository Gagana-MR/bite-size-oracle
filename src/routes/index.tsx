import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/AuthLayout";
import { PhoneAuthForm } from "@/components/PhoneAuthForm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — NutriVision AI" },
      { name: "description", content: "Sign in with your phone number and password to NutriVision AI." },
      { property: "og:title", content: "Sign in — NutriVision AI" },
      { property: "og:description", content: "Smart food recognition. Smarter nutrition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthLayout><PhoneAuthForm /></AuthLayout>,
});

