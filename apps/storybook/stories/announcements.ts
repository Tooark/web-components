import { announce } from "@tooark/core";

/** O que a região de anúncios sem urgência recebe a partir daqui, na ordem. */
export function hearAnnouncements(): { said: string[]; stop: () => void } {
  // A região nasce no primeiro anúncio.
  announce("");
  const region = document.querySelector('[data-ark="announcer-polite"]') as HTMLElement;
  const said: string[] = [];
  const observer = new MutationObserver(() => {
    if (region.textContent) said.push(region.textContent);
  });
  observer.observe(region, { childList: true });
  return { said, stop: () => observer.disconnect() };
}
