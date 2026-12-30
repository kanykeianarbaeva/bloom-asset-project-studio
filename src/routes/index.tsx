import { createFileRoute } from "@tanstack/react-router";
import { BloomApp } from "@/components/bloom/BloomApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bloom — Your safe space" },
      {
        name: "description",
        content: "Уютный интерактивный дневник для бережной заботы о своём настроении.",
      },
      { property: "og:title", content: "Bloom — Your safe space" },
      {
        property: "og:description",
        content: "Уютный интерактивный дневник для бережной заботы о своём настроении.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BloomApp,
});
