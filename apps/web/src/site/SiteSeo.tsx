import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_ORIGIN } from "./content";

function upsertMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  const created = !element;
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  const previous = element.getAttribute("content") ?? "";
  element.setAttribute("content", content);
  return () => {
    if (created) element?.remove();
    else element?.setAttribute("content", previous);
  };
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  const created = !element;
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  const previous = element.getAttribute("href") ?? "";
  element.setAttribute("href", href);
  return () => {
    if (created) element?.remove();
    else element?.setAttribute("href", previous);
  };
}

export function SiteSeo({ title, description, path }: { title: string; description: string; path?: string }) {
  const location = useLocation();
  const resolvedPath = path ?? location.pathname;
  const canonicalUrl = `${SITE_ORIGIN}${resolvedPath === "/" ? "/" : resolvedPath.replace(/\/+$/, "")}`;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    const cleanups = [
      upsertMeta('meta[name="description"]', "name", "description", description),
      upsertMeta('meta[property="og:type"]', "property", "og:type", "website"),
      upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", "EletroRent"),
      upsertMeta('meta[property="og:title"]', "property", "og:title", title),
      upsertMeta('meta[property="og:description"]', "property", "og:description", description),
      upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl),
      upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image"),
      upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title),
      upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description),
      upsertLink("canonical", canonicalUrl),
    ];
    return () => {
      document.title = previousTitle;
      for (const cleanup of cleanups) cleanup();
    };
  }, [title, description, canonicalUrl]);

  return null;
}
