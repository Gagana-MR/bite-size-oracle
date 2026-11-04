import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help center — NutriVision AI" },
      { name: "description", content: "Answers to common questions about scanning food and calorie estimates." },
      { property: "og:title", content: "Help center — NutriVision AI" },
      { property: "og:description", content: "Get help using NutriVision AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AppShell title="Help center">{() => <Help />}</AppShell>,
});

const faqs = [
  ["How do I scan food?", "On the Home page tap Camera to take a photo, or Choose file to pick an image. The AI will identify the dish and estimate calories."],
  ["Why was my image rejected?", "Only JPG, PNG and WEBP images up to 10 MB are accepted. Make sure the food is clearly visible and well lit."],
  ["How accurate are the calories?", "They're estimates based on the recognized dish and portion size. Use them as a guide, not medical advice."],
  ["Where can I see past scans?", "Open the menu (☰) and tap Past history."],
  ["How do I change my daily goal?", "Open the menu, go to Profile, and update your daily calorie goal."],
];

function Help() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold">Help center</h1>
      <Accordion type="single" collapsible className="glass rounded-3xl px-6">
        {faqs.map(([q, a]) => (
          <AccordionItem key={q} value={q ?? ""}>
            <AccordionTrigger className="text-left">{q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <a href="mailto:support@nutrivision.app" className="glass flex items-center gap-3 rounded-2xl p-4 hover:border-primary/50">
        <Mail className="h-5 w-5 text-primary" /> <span>Still need help? <b>support@nutrivision.app</b></span>
      </a>
    </div>
  );
}
