import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/AuthLayout";
import { PhoneAuthForm } from "@/components/PhoneAuthForm";

export const Route = createFileRoute("/phone-login")({
  head: () => ({ meta: [
    { title: "Phone sign in — NutriVision AI" },
    { name: "description", content: "Sign in to NutriVision AI with your phone number and password." },
    { property: "og:title", content: "Phone sign in — NutriVision AI" },
    { property: "og:description", content: "Phone number and password sign-in for NutriVision AI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AuthLayout><PhoneAuthForm /></AuthLayout>,
});