import { useEffect } from "react";

function upsertMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  const previous = element.getAttribute("content") ?? "";
  element.setAttribute("content", content);
  return () => element?.setAttribute("content", previous);
}

export function SiteSeo({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    const restoreDescription = upsertMeta('meta[name="description"]', "name", "description", description);
    const restoreOgTitle = upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    const restoreOgDescription = upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    return () => {
      document.title = previousTitle;
      restoreDescription();
      restoreOgTitle();
      restoreOgDescription();
    };
  }, [title, description]);

  return null;
}
