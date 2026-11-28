import { useEffect } from "react";

const ORIGIN = "https://nitimaan-website.vercel.app"; // update when the final domain is live

/** Sets title, description, canonical and Open Graph tags per page (client-side SEO basics). */
export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    const url = ORIGIN + window.location.pathname.replace(/\/$/, "");
    const set = (selector: string, attr: string, value: string) => {
      document.head.querySelector(selector)?.setAttribute(attr, value);
    };
    set('meta[name="description"]', "content", description);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", description);
    set('meta[property="og:url"]', "content", url);
    set('meta[name="twitter:title"]', "content", title);
    set('meta[name="twitter:description"]', "content", description);
    set('link[rel="canonical"]', "href", url);
  }, [title, description]);
}
