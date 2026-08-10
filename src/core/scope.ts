import { COUNTRIES, countryById } from "./countries";
import { regionById } from "./regions";
import { languageInfo } from "./translations";
import type { Scope, Target } from "./types";

/**
 * Resolves a country into the one shape the engine works against.
 *
 * There used to be three kinds of scope — country, region and world — and one
 * `Target` that flattened all of them. It was a mistake. A region target
 * carried a made-up "draft language" (Europe's was French), a list of outlets
 * borrowed from whichever countries happened to be first, and a coverage set
 * pooled across markets that had nothing to do with each other. Ask it about
 * the United Kingdom and it answered with Al Jazeera and a French draft.
 *
 * So there is one scope now. Everything downstream — the four measures, the
 * evidence, the source mix, the language, the actors, the deadline clock —
 * belongs to exactly one country and cannot silently borrow from another.
 */
/**
 * "in the United Kingdom", not "in United Kingdom".
 *
 * Small, but this string appears in headings and in the exported brief, and a
 * government communications tool that cannot write the name of the country it
 * is briefing on reads as exactly the machine-generated output the product is
 * arguing against. Every country on this list that takes a definite article
 * begins with "United"; if that ever stops being true, this becomes a field on
 * the country record rather than a rule.
 */
const withArticle = (name: string) => (name.startsWith("United") ? `the ${name}` : name);

export function targetFor(scope: Scope): Target {
  const c = countryById(scope.id) ?? COUNTRIES[0];
  const region = regionById(c.region);
  const primaryLang = c.language.split(" · ")[0];

  return {
    id: c.id,
    name: c.name,
    theName: withArticle(c.name),
    hub: c.hub,
    langCode: c.langCode,
    language: primaryLang,
    languageNative: languageInfo(c.langCode).endonym,
    outlets: c.outlets,
    register: c.register,
    zone: c.zone,
    gdelt: c.gdelt,
    regionId: c.region,
    regionName: region?.name ?? "",
  };
}

export const scopeLabel = (scope: Scope) => targetFor(scope).name;
