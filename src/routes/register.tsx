import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/AuthLayout";
import { PhoneAuthForm } from "@/components/PhoneAuthForm";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — NutriVision AI" },
      { name: "description", content: "Create your NutriVision AI account and start tracking calories with AI." },
      { property: "og:title", content: "Create account — NutriVision AI" },
      { property: "og:description", content: "Start your nutrition journey with AI food recognition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AuthLayout><PhoneAuthForm registration /></AuthLayout>,
});
