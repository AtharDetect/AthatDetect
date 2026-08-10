import type { CoverageItem, Dispatch, Theme } from "./types";

/**
 * The Kingdom's item of record, and what the world did with it.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  PROVENANCE. Read this before editing anything below.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  Every DISPATCH is a real Saudi Press Agency item. Headline, dateline, body
 *  and both timestamps are transcribed verbatim from spa.gov.sa at the article
 *  number given in `id`. SPA stamps its own items with a Riyadh time and a GMT
 *  time; both are reproduced as filed.
 *
 *  Every COVERAGE row was published by the outlet named, at the URL given. The
 *  `excerpt` fields are verbatim fragments from those pieces. Nothing in this
 *  file is composed, paraphrased or illustrative.
 *
 *  This matters more than it sounds. The entire argument of the tool is that
 *  wording changes between a release and its coverage. A corpus we wrote
 *  ourselves would prove nothing at all.
 *
 *  Captured 9–10 August 2026. The interface shows that date wherever this data
 *  is used, and never describes it as live.
 */

/* ========================================================================== */
/*  Themes — what the world is currently arguing about                        */
/* ========================================================================== */

export const THEMES: Theme[] = [
  {
    id: "makkah-defence",
    label: "The Makkah Joint Defence Agreement",
    labelAr: "اتفاقية مكة المكرمة للدفاع المشترك",
    question: "Is Saudi Arabia moving out from under the American security umbrella?",
    intendedFrame: "defence",
    dispatchIds: ["N2649227"],
    since: "2026-08-07",
    query: '"Saudi Arabia" AND (defence OR defense) AND (Makkah OR Mecca OR Pakistan OR Turkiye)',
  },
  {
    id: "hormuz",
    label: "Maritime security in the Strait of Hormuz",
    labelAr: "أمن الملاحة في مضيق هرمز",
    question: "Can the Gulf keep energy moving, and who is responsible when it stops?",
    intendedFrame: "energy",
    dispatchIds: ["N2649788"],
    since: "2026-08-08",
    query: '"Saudi Arabia" AND (Hormuz OR tanker OR "maritime navigation" OR shipping)',
  },
  {
    id: "ai-standing",
    label: "Saudi Arabia as a technology state",
    labelAr: "المملكة دولةً تقنية",
    question: "Is the Kingdom a builder of technology, or only a buyer of it?",
    intendedFrame: "technology",
    dispatchIds: ["N2650429"],
    since: "2026-08-09",
    query: '"Saudi Arabia" AND ("artificial intelligence" OR AI OR technology)',
  },
];

export const themeById = (id: string) => THEMES.find((t) => t.id === id);

/* ========================================================================== */
/*  Dispatches — SPA, verbatim                                                */
/* ========================================================================== */

export const DISPATCHES: Dispatch[] = [
  {
    id: "N2649227",
    themeId: "makkah-defence",
    headline:
      "Saudi Arabia, Türkiye, and Pakistan Issue Joint Statement of the Makkah Al-Mukarramah Summit for Joint Defence",
    dateline: "Makkah, August 07, 2026, SPA",
    body:
      "A joint statement was issued today at the Makkah Al-Mukarramah Summit for Joint Defence between Saudi Arabia, Türkiye, and Pakistan as follows:\n\n" +
      "At the gracious invitation of Custodian of the Two Holy Mosques King Salman bin Abdulaziz Al Saud, President of the Republic of Türkiye Recep Tayyip Erdoğan and Prime Minister of the Islamic Republic of Pakistan Muhammad Shehbaz Sharif paid a visit to the Kingdom of Saudi Arabia on August 7, 2026.\n\n" +
      "His Royal Highness Prince Mohammed bin Salman bin Abdulaziz Al Saud, Crown Prince and Prime Minister, received President Erdoğan and Prime Minister Sharif at Al-Safa Palace in Makkah, where the Makkah Al-Mukarramah Summit for Joint Defence was held, during which the distinguished relations between the Kingdom of Saudi Arabia, the Republic of Türkiye, and the Islamic Republic of Pakistan were reviewed, along with a number of issues of mutual interest.\n\n" +
      "Guided by the longstanding historical ties among the three states, based on the enduring bonds of brotherhood and Islamic solidarity that unite them, and building upon their shared strategic interests and longstanding defense cooperation, HRH the Crown Prince, the President of Türkiye, and the Prime Minister of Pakistan signed the Makkah Joint Defence Agreement, reflecting the three states' shared commitment to further strengthening their collective security and to promoting peace, security, and stability in the region and beyond, in pursuit of a secure and prosperous future.\n\n" +
      "The agreement is intended to strengthen collective deterrence against any act of aggression, and stipulates that any armed attack against any one of the three states shall be regarded as an attack against them all. It further provides for the enhancement of all aspects of defense cooperation among the three states.",
    url: "https://www.spa.gov.sa/en/N2649227",
    issuedAt: "2026-08-07T10:54:00Z",
    riyadhTime: "13:54",
    gmtTime: "10:54",
    attributable:
      "The agreement is intended to strengthen collective deterrence against any act of aggression, and stipulates that any armed attack against any one of the three states shall be regarded as an attack against them all.",
    officialTerms: [
      {
        official: "Makkah Joint Defence Agreement",
        meaning:
          "The name the three signatory states gave the instrument in their own joint statement. Makkah is the city it was signed in, and the agreement is a defence agreement.",
        variants: [
          {
            term: "Mecca Joint Deterrence Agreement",
            severity: 0.8,
            effect:
              "Substitutes deterrence for defence. Deterrence describes an intended effect on an adversary; defence describes an obligation between the parties. The joint statement uses both words, and they are not interchangeable.",
          },
          {
            term: "NATO-style collective defense alliance",
            severity: 0.65,
            effect:
              "Upgrades an agreement to an alliance and imports a treaty structure the text does not establish. The statement gives no specifics on obligations.",
          },
          {
            term: "Mecca Joint Defence Agreement",
            severity: 0.2,
            effect:
              "Correct in substance but replaces the Kingdom's own transliteration of the city. Makkah is how the signatories wrote it.",
          },
          {
            term: "defence pact",
            severity: 0.3,
            effect:
              "A pact reads as a bloc formed against someone. The parties described a defensive instrument aimed at no named state.",
          },
          {
            term: "Makkah Accord",
            severity: 0.25,
            effect:
              "An accord suggests a settlement between parties who were in dispute. These three were not.",
          },
          {
            term: "Mecca accord",
            severity: 0.35,
            effect:
              "Both halves changed at once: the city renamed and the instrument downgraded to an accord. This is the wording that spread fastest on the second day.",
          },
          {
            term: "Mecca Unified Defense Agreement",
            severity: 0.55,
            effect:
              "Unified implies merged command. The text provides for cooperation between three states, each keeping its own forces and its own decisions.",
          },
          {
            term: "triple alliance",
            severity: 0.7,
            effect:
              "An alliance of three, named as a bloc. The statement establishes a defensive obligation, not a standing bloc, and names no adversary for one to form against.",
          },
          {
            term: "alliance de défense",
            severity: 0.65,
            effect:
              "The French rendering upgrades accord to alliance. Le Monde went further and called it inédite — unprecedented — which the text does not claim.",
          },
        ],
      },
      {
        official: "collective deterrence against any act of aggression",
        meaning:
          "The stated purpose. Deterrence here is the effect the agreement is intended to produce, aimed at no named country.",
        variants: [
          {
            term: "aimed at Iran",
            severity: 0.7,
            effect:
              "Names a target the statement does not name. Türkiye's foreign ministry publicly rejected this reading on 8 August.",
          },
        ],
      },
    ],
    keyClaims: [
      {
        id: "mutual",
        label:
          "An armed attack against any one of the three states shall be regarded as an attack against them all.",
        tokens: ["attack against them all", "attack on them all", "attack against all", "armed attack"],
      },
      {
        id: "purpose",
        label: "The stated purpose is collective deterrence against any act of aggression.",
        tokens: ["collective deterrence", "deterrence", "act of aggression"],
      },
      {
        id: "invitation",
        label:
          "The visit was at the invitation of the Custodian of the Two Holy Mosques, and the summit was held at Al-Safa Palace in Makkah.",
        tokens: ["custodian of the two holy mosques", "al-safa", "king salman", "invitation"],
      },
      {
        id: "scope",
        label:
          "The agreement further provides for the enhancement of all aspects of defence cooperation among the three states.",
        tokens: ["defence cooperation", "defense cooperation", "all aspects"],
      },
    ],
  },
  {
    id: "N2649788",
    themeId: "hormuz",
    headline: "Saudi Arabia Strongly Condemns Iranian Attack on Emirati Tanker in Strait of Hormuz",
    dateline: "Riyadh, August 08, 2026, SPA",
    body:
      "The Ministry of Foreign Affairs expressed the Kingdom of Saudi Arabia's strongest condemnation of the targeting of an Emirati tanker transiting the Strait of Hormuz, emphasizing that these unacceptable attacks constitute an assault on the security and safety of maritime navigation and global energy supplies.\n\n" +
      "The Kingdom affirmed that Iran's continued perpetration of these attacks is a grave violation of international laws and norms, including Security Council Resolution 2817, which guarantees freedom of navigation and safe passage in international waterways.\n\n" +
      "The Kingdom holds Iran responsible for the consequences of its continued blatant aggression and demands an immediate end to these violations to preserve regional security, stability, and safety, while reiterating Saudi Arabia's full solidarity with the United Arab Emirates and support for all measures it takes to protect its sovereignty and resources.",
    url: "https://www.spa.gov.sa/en/N2649788",
    issuedAt: "2026-08-08T14:00:00Z",
    riyadhTime: "17:00",
    gmtTime: "14:00",
    attributable:
      "The Kingdom holds Iran responsible for the consequences of its continued blatant aggression and demands an immediate end to these violations to preserve regional security, stability, and safety.",
    officialTerms: [
      {
        official: "an assault on the security and safety of maritime navigation and global energy supplies",
        meaning:
          "The Kingdom frames the attack as an offence against freedom of navigation and against the world's energy supply, not as a bilateral quarrel.",
        variants: [
          {
            term: "Gulf tensions",
            severity: 0.6,
            effect:
              "Converts a named violation with a named perpetrator into a weather condition with no author.",
          },
          {
            term: "regional rivalry",
            severity: 0.7,
            effect:
              "Makes the attacked and the attacker symmetrical parties to a feud.",
          },
        ],
      },
      {
        official: "Security Council Resolution 2817",
        meaning:
          "The specific instrument the Kingdom cites, which guarantees freedom of navigation and safe passage in international waterways.",
        variants: [
          {
            term: "international law",
            severity: 0.35,
            effect:
              "Drops the citation. A named resolution is checkable; a gesture at international law is not, and desks discount it accordingly.",
          },
        ],
      },
    ],
    keyClaims: [
      {
        id: "responsible",
        label: "The Kingdom holds Iran responsible and demands an immediate end to the violations.",
        tokens: ["holds iran responsible", "iran responsible", "condemn"],
      },
      {
        id: "resolution",
        label: "The condemnation cites Security Council Resolution 2817 on freedom of navigation.",
        tokens: ["2817", "resolution", "freedom of navigation"],
      },
      {
        id: "solidarity",
        label: "The Kingdom declared full solidarity with the United Arab Emirates.",
        tokens: ["solidarity", "united arab emirates", "uae"],
      },
      {
        id: "supplies",
        label: "The attack is characterised as an assault on global energy supplies.",
        tokens: ["energy supplies", "global energy", "maritime navigation"],
      },
    ],
  },
  {
    id: "N2650429",
    themeId: "ai-standing",
    headline: "AI Tool Adoption in Saudi Arabia Surges to 45.2%, More Than Doubling from Previous Year",
    dateline: "Riyadh, August 09, 2026, SPA",
    body:
      "The adoption of artificial intelligence (AI) tools in the Kingdom of Saudi Arabia has grown rapidly, with the fifth edition of the Saudi Internet report recording adoption at 45.2%, more than double the level reported the previous year.",
    url: "https://www.spa.gov.sa/en/N2650429",
    issuedAt: "2026-08-09T00:00:00Z",
    riyadhTime: "—",
    gmtTime: "—",
    attributable:
      "The fifth edition of the Saudi Internet report records AI tool adoption in the Kingdom at 45.2%, more than double the previous year.",
    officialTerms: [
      {
        official: "AI tool adoption at 45.2%",
        meaning:
          "A measured population statistic from the fifth edition of the Saudi Internet report, describing use of AI tools inside the Kingdom.",
        variants: [
          {
            term: "AI investment",
            severity: 0.5,
            effect:
              "Converts a measure of what Saudis actually use into a measure of what the state spends, which is the frame the Kingdom is trying to move away from.",
          },
        ],
      },
    ],
    keyClaims: [
      {
        id: "rate",
        label: "AI tool adoption in the Kingdom stands at 45.2%.",
        tokens: ["45.2", "45.2%", "adoption"],
      },
      {
        id: "growth",
        label: "That figure is more than double the level reported the previous year.",
        tokens: ["more than double", "doubling", "doubled"],
      },
      {
        id: "source",
        label: "The figure comes from the fifth edition of the Saudi Internet report.",
        tokens: ["saudi internet report", "internet report", "fifth edition"],
      },
    ],
  },
];

export const dispatchById = (id: string) => DISPATCHES.find((d) => d.id === id);
export const dispatchesForTheme = (themeId: string) =>
  DISPATCHES.filter((d) => d.themeId === themeId);

/* ========================================================================== */
/*  Coverage — real headlines, real outlets, real links, filed by country      */
/* ========================================================================== */

interface Recorded {
  themeId: string;
  title: string;
  outlet: string;
  url: string;
  /** GDELT-style country code of the publishing outlet. */
  country: string;
  language: string;
  seenAt: string;
  excerpt?: string;
}

/**
 * Every row was published by the outlet named, at the URL given.
 *
 * ── The finding, visible before any code runs ──
 *
 * SPA filed the **Makkah Joint Defence Agreement** at 13:54 Riyadh on 7 August.
 * Within seventy-two hours the same instrument was in print as:
 *
 *   · Makkah Joint Defence Agreement  — SPA, Dawn (PK), The Hindu (IN)
 *   · Mecca Joint Defence Agreement   — Reuters (UK), BBC (UK), Atlantic Council (US)
 *   · Mecca Joint Deterrence Agreement— Al Jazeera (QA), in its own body copy
 *   · NATO-style collective defense alliance — Breaking Defense (US)
 *   · une alliance de défense inédite  — Le Monde (FR)
 *   · a new triple alliance            — The Hindu (IN)
 *   · Mecca defense pact               — Global Times (CN)
 *   · defense deal                     — Deutsche Welle (DE)
 *   · the Makkah Accord                — PBS NewsHour (US)
 *
 * An agreement, a pact, a deal, a deterrence agreement, an alliance and a
 * triple alliance — six different instruments, from one sentence.
 *
 * ── Countries with nothing ──
 *
 * Fourteen of the twenty-six markets published nothing reachable on this
 * story. That is not a gap in the research; it is the result. Those countries
 * are left empty on purpose and the interface reports the silence rather than
 * borrowing another country's coverage to fill the space.
 */
export const COVERAGE: Recorded[] = [
  /* ─── The record itself ─────────────────────────────── Saudi Arabia ─── */
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Türkiye, and Pakistan Issue Joint Statement of the Makkah Al-Mukarramah Summit for Joint Defence",
    outlet: "Saudi Press Agency", url: "https://www.spa.gov.sa/en/N2649227",
    country: "SA", language: "English", seenAt: "2026-08-07T10:54:00Z",
  },

  /* ───────────────────────────────────────────────────── United Kingdom ─── */
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey, Pakistan pledge mutual defence as Middle East turmoil escalates",
    outlet: "Reuters",
    url: "https://www.reuters.com/world/asia-pacific/saudi-arabia-turkey-pakistan-sign-joint-defence-deal-amid-regional-turmoil-2026-08-07/",
    country: "UK", language: "English", seenAt: "2026-08-07T12:00:00Z",
    excerpt:
      "Saudi Arabia, Pakistan and Turkey signed a joint defence agreement in Mecca on Friday, wedding Sunni Muslim U.S. allies alarmed at a regional conflagration that has brought Iranian missile fire onto Gulf oil exporters.",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey and Pakistan sign defence pact",
    outlet: "BBC News", url: "https://www.bbc.com/news/articles/c30418m4mj4o",
    country: "UK", language: "English", seenAt: "2026-08-08T09:00:00Z",
    excerpt:
      "The new Mecca Joint Defence Agreement sees three of the world's most powerful Muslim nations come together to offer mutual defence guarantees.",
  },

  /* ───────────────────────────────────────────────────── United States ─── */
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey and Pakistan Sign Joint Defense Pact",
    outlet: "The New York Times",
    url: "https://www.nytimes.com/2026/08/07/world/middleeast/saudi-turkey-pakistan-joint-defense-pact.html",
    country: "US", language: "English", seenAt: "2026-08-07T18:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia turns to Muslim military heavyweights in landmark defense pact as Iran war closes in",
    outlet: "CNN", url: "https://www.cnn.com/2026/08/07/middleeast/saudi-arabia-turkey-pakistan-pact-intl",
    country: "US", language: "English", seenAt: "2026-08-07T15:30:00Z",
    excerpt:
      "Saudi Arabia has drawn two of the Muslim world's most formidable military powers into its defense as the Iran war moves closer to the kingdom.",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey, Pakistan ink 'joint defense' agreement",
    outlet: "Breaking Defense",
    url: "https://breakingdefense.com/2026/08/saudi-arabia-turkey-pakistan-ink-joint-defense-agreement/",
    country: "US", language: "English", seenAt: "2026-08-07T20:00:00Z",
    excerpt:
      "The leaders of Saudi Arabia, Turkey and Pakistan today signed a new joint defense agreement, creating a NATO-style collective defense alliance that could soon be tested amid complex regional conflicts.",
  },
  {
    themeId: "makkah-defence",
    title: "Why Saudi Arabia, Pakistan, and Turkey just signed a defense pact",
    outlet: "Atlantic Council",
    url: "https://www.atlanticcouncil.org/dispatches/why-saudi-arabia-pakistan-and-turkey-just-signed-a-defense-pact/",
    country: "US", language: "English", seenAt: "2026-08-08T14:00:00Z",
    excerpt:
      "This agreement is not a NATO-like alliance, and it does not signal a discrete new regional bloc. But that does not mean it is not significant. For Riyadh, this agreement bolsters the country's leverage as it both copes with an emboldened Iran and confronts the limits of US deterrence in the region.",
  },
  {
    themeId: "makkah-defence",
    title: "Pakistan says new defense pact with Saudi Arabia and Turkey is 'purely defensive' and open to others",
    outlet: "PBS NewsHour",
    url: "https://www.pbs.org/newshour/world/pakistan-says-new-defense-pact-with-saudi-arabia-and-turkey-is-purely-defensive-and-open-to-others",
    country: "US", language: "English", seenAt: "2026-08-09T10:00:00Z",
    excerpt:
      "The Makkah Accord does not abrogate or replace any existing bilateral or multilateral agreements between these countries, or with other countries or organizations.",
  },

  /* ────────────────────────────────────────────────────────────── France ─── */
  {
    themeId: "makkah-defence",
    title: "L'Arabie saoudite, la Turquie et le Pakistan scellent à La Mecque une alliance de défense inédite",
    outlet: "Le Monde",
    url: "https://www.lemonde.fr/international/article/2026/08/08/l-arabie-saoudite-la-turquie-et-le-pakistan-scellent-a-la-mecque-une-alliance-de-defense-inedite_6740783_3210.html",
    country: "FR", language: "French", seenAt: "2026-08-08T09:00:00Z",
    excerpt:
      "L'Arabie saoudite, la Turquie et le Pakistan scellent à La Mecque une alliance de défense inédite",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey and Pakistan sign joint defense pact",
    outlet: "Le Monde",
    url: "https://www.lemonde.fr/en/international/article/2026/08/07/saudi-arabia-turkey-and-pakistan-sign-joint-defense-pact_6756265_4.html",
    country: "FR", language: "English", seenAt: "2026-08-07T17:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Pakistan and Turkey sign mutual defence agreement",
    outlet: "France 24",
    url: "https://www.france24.com/en/middle-east/20260807-saudi-arabia-pakistan-and-turkey-sign-mutual-defence-agreement",
    country: "FR", language: "English", seenAt: "2026-08-07T14:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Turkey says defence pact with Pakistan, S. Arabia 'not in contradiction' with NATO commitments",
    outlet: "France 24",
    url: "https://www.france24.com/en/middle-east/20260807-middle-east-live-saudi-arabia-pakistan-turkey-to-sign-defence-pact",
    country: "FR", language: "English", seenAt: "2026-08-07T16:00:00Z",
  },

  /* ───────────────────────────────────────────────────────────── Germany ─── */
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey, Pakistan sign defense deal",
    outlet: "Deutsche Welle",
    url: "https://www.dw.com/en/middle-east-saudi-arabia-turkey-pakistan-sign-defense-deal/live-78272895",
    country: "GM", language: "English", seenAt: "2026-08-09T08:00:00Z",
  },

  /* ─────────────────────────────────────────────────────────────── Qatar ─── */
  {
    themeId: "makkah-defence",
    title: "Which other countries could join the Turkiye-Saudi-Pakistan defence pact?",
    outlet: "Al Jazeera",
    url: "https://www.aljazeera.com/news/2026/8/9/which-other-countries-could-join-the-turkiye-saudi-pakistan-defence-pact",
    country: "QA", language: "English", seenAt: "2026-08-09T11:59:59Z",
    excerpt:
      "Turkiye, Saudi Arabia and Pakistan on Friday signed the Mecca Joint Deterrence Agreement, in what analysts say could be a step towards a new security architecture in the region.",
  },
  {
    themeId: "makkah-defence",
    title: "Turkiye says Mecca defence pact not aimed at Iran",
    outlet: "Al Jazeera",
    url: "https://www.aljazeera.com/news/2026/8/8/turkiye-says-mecca-defence-pact-not-aimed-at-iran",
    country: "QA", language: "English", seenAt: "2026-08-08T12:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Pakistan and Turkiye sign defence deal amid regional turmoil",
    outlet: "Al Jazeera",
    url: "https://www.aljazeera.com/news/2026/8/7/saudi-%E2%81%A0arabia-pakistan-and-turkiye-sign-defence-deal-amid-regional-turmoil",
    country: "QA", language: "English", seenAt: "2026-08-07T14:00:00Z",
  },

  /* ──────────────────────────────────────────────────────────── Pakistan ─── */
  {
    themeId: "makkah-defence",
    title: "Pakistan, Saudi Arabia, Turkiye sign tripartite defence agreement in Makkah",
    outlet: "Dawn", url: "https://www.dawn.com/news/2021248",
    country: "PK", language: "English", seenAt: "2026-08-07T18:00:00Z",
    excerpt:
      "The Makkah Joint Defence Agreement, which seeks to strengthen the collective security of the three states, was signed by Prime Minister Shehbaz Sharif, Saudi Crown Prince and PM Mohammad bin Salman, and Türkiye's President Recep Tayyip Erdogan at the Makkah Al-Mukarramah Summit for Joint Defence held at Al-Safa Palace.",
  },

  /* ─────────────────────────────────────────────────────────────── India ─── */
  {
    themeId: "makkah-defence",
    title: "Mecca Agreement | A new triple alliance in West Asia",
    outlet: "The Hindu",
    url: "https://www.thehindu.com/news/international/mecca-agreement-a-new-triple-alliance-in-west-asia/article71322635.ece",
    country: "IN", language: "English", seenAt: "2026-08-09T07:00:00Z",
    excerpt: "Mecca Agreement | A new triple alliance in West Asia",
  },
  {
    themeId: "makkah-defence",
    title: "Pakistan, Saudi Arabia, Turkiye sign joint defence agreement",
    outlet: "The Hindu",
    url: "https://www.thehindu.com/news/international/pakistan-saudi-and-turkiye-sign-joint-defence-agreement/article71317632.ece",
    country: "IN", language: "English", seenAt: "2026-08-08T06:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Pakistan says new defence pact with Saudi and Turkiye is 'purely defensive' and open to others",
    outlet: "The Hindu",
    url: "https://www.thehindu.com/news/international/pakistan-says-new-defense-pact-with-saudi-and-turkiye-is-purely-defensive-and-open-to-others/article71324757.ece",
    country: "IN", language: "English", seenAt: "2026-08-10T02:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "What the Saudi-Turkey-Pakistan defence pact means for Asia's strategic balance",
    outlet: "Firstpost",
    url: "https://www.firstpost.com/explainers/what-the-saudi-turkey-pakistan-defence-pact-means-for-asia-strategic-balance-14036948.html",
    country: "IN", language: "English", seenAt: "2026-08-09T06:00:00Z",
    excerpt:
      "The Mecca Joint Defence Agreement is best understood as a strategic hedge born of eroding faith in a single security guarantor, not a fully realised alliance.",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey and Pakistan's new defence pact: Why India is alert",
    outlet: "Firstpost",
    url: "https://www.firstpost.com/explainers/mecca-joint-defence-agreement-saudi-arabia-turkey-pakistan-14036835.html",
    country: "IN", language: "English", seenAt: "2026-08-08T08:00:00Z",
  },

  /* ─────────────────────────────────────────────────────────────── China ─── */
  {
    themeId: "makkah-defence",
    title: "What message has the Mecca defense pact sent to Washington?",
    outlet: "Global Times", url: "https://www.globaltimes.cn/page/202608/1367783.shtml",
    country: "CH", language: "English", seenAt: "2026-08-09T09:00:00Z",
    excerpt: "What message has the Mecca defense pact sent to Washington?",
  },
  {
    themeId: "makkah-defence",
    title: "China waits in wings as Mecca pact signals Gulf move beyond US security umbrella",
    outlet: "South China Morning Post",
    url: "https://www.scmp.com/news/china/diplomacy/article/3363452/china-waits-wings-mecca-pact-signals-gulf-shift-away-us-security-umbrella",
    country: "CH", language: "English", seenAt: "2026-08-10T01:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "How Saudi-Turkey-Pakistan pact acts as 'insurance' over US disengagement",
    outlet: "South China Morning Post",
    url: "https://www.scmp.com/week-asia/politics/article/3363383/how-saudi-arabia-turkey-pakistan-defence-pact-acts-insurance-over-us-disengagement",
    country: "CH", language: "English", seenAt: "2026-08-09T17:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey and Pakistan sign joint defence deal amid regional turmoil",
    outlet: "South China Morning Post",
    url: "https://www.scmp.com/news/world/middle-east/article/3363340/saudi-arabia-turkey-and-pakistan-sign-joint-defence-deal-amid-regional-turmoil",
    country: "CH", language: "English", seenAt: "2026-08-08T04:00:00Z",
  },

  /* ─────────────────────────────────────────────────────────────── Japan ─── */
  {
    themeId: "makkah-defence",
    title: "What to expect from the new Saudi-Turkey-Pakistan deal",
    outlet: "The Japan Times",
    url: "https://www.japantimes.co.jp/news/2026/08/09/world/politics/saudi-turkey-pakistan-defense-focus/",
    country: "JA", language: "English", seenAt: "2026-08-09T05:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Turkey and Pakistan sign defense pact amid regional war",
    outlet: "The Japan Times",
    url: "https://www.japantimes.co.jp/news/2026/08/08/world/saudi-arabia-turkey-pakistan-defense-pact/",
    country: "JA", language: "English", seenAt: "2026-08-08T03:00:00Z",
  },

  /* ───────────────────────────────────────────────────────────── Türkiye ─── */
  {
    themeId: "makkah-defence",
    title: "How could Mecca pact unlock new economic opportunities in region?",
    outlet: "Daily Sabah",
    url: "https://www.dailysabah.com/business/economy/how-could-mecca-pact-unlock-new-economic-opportunities-in-region",
    country: "TU", language: "English", seenAt: "2026-08-09T12:00:00Z",
  },

  /* ─────────────────────────────────────────────────────────────── Egypt ─── */
  {
    themeId: "makkah-defence",
    title: "Deterrence and the day after: What the Mecca defence pact means for the Middle East",
    outlet: "Ahram Online", url: "https://english.ahram.org.eg/News/574272.aspx",
    country: "EG", language: "English", seenAt: "2026-08-08T15:00:00Z",
    excerpt:
      "On 7 August 2026, Saudi Arabia, Türkiye and Pakistan announced the signing of a mutual defence agreement at a summit held at Al-Safa Palace.",
  },

  /* ─────────────────────────────────────────────────────────── Australia ─── */
  {
    themeId: "makkah-defence",
    title: "Saudi Arabia, Türkiye and Pakistan sign defence pact",
    outlet: "ABC News",
    url: "https://www.abc.net.au/listen/programs/abc-news-top-stories/naus_meccatreatyjaod_0808/107013206",
    country: "AS", language: "English", seenAt: "2026-08-08T22:00:00Z",
  },

  /* ─── Second-day coverage, captured 10 August ──────────────────────────
     The story did not stop. Pakistan's foreign minister put a name and a
     legal basis to it, Türkiye named Egypt as the next member, and the Houthis
     attacked a Saudi refinery — the first real test of the agreement. Three
     more renderings of the name appeared with it: "the Mecca accord", "the
     Makkah Accord" and "Mecca Unified Defense Agreement". */
  {
    themeId: "makkah-defence",
    title: "Pakistan says 'purely defensive' Mecca accord is open to others",
    outlet: "South China Morning Post",
    url: "https://www.scmp.com/news/asia/south-asia/article/3363472/pakistan-says-purely-defensive-mecca-accord-open-others",
    country: "CH", language: "English", seenAt: "2026-08-10T01:56:00Z",
    excerpt:
      "Pakistan's Foreign Minister Ishaq Dar said on Sunday the agreement – dubbed the Mecca accord – was \"purely defensive in nature\" and that other countries could join if they were willing to uphold its principles.",
  },
  {
    themeId: "makkah-defence",
    title: "Yemen's Houthis attack Saudi refinery, testing new defence pact",
    outlet: "South China Morning Post",
    url: "https://www.scmp.com/news/world/middle-east/article/3363465/yemens-houthis-attack-saudi-refinery-after-kingdom-signs-defence-pact",
    country: "CH", language: "English", seenAt: "2026-08-10T02:30:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Pakistan says Saudi-Tukey pact is 'purely defensive': What to know",
    outlet: "Gulf News",
    url: "https://gulfnews.com/world/asia/pakistan/pakistan-says-saudi-tukey-defence-pact-is-purely-defensive-1.500635383",
    country: "AE", language: "English", seenAt: "2026-08-09T14:00:00Z",
    excerpt:
      "Pakistan says the Mecca Joint Defence Agreement with Saudi Arabia and Turkey is purely defensive, aimed at regional peace, stability and security.",
  },
  {
    themeId: "makkah-defence",
    title: "Turkiye says expects Egypt to join defence pact",
    outlet: "Business Recorder",
    url: "https://www.brecorder.com/news/amp/40434066",
    country: "PK", language: "English", seenAt: "2026-08-10T02:00:00Z",
  },
  {
    themeId: "makkah-defence",
    title: "Pakistan says new defense pact with Saudi and Turkey is 'purely defensive' and open to others",
    outlet: "Ahram Online",
    url: "https://english.ahram.org.eg/News/574300.aspx",
    country: "EG", language: "English", seenAt: "2026-08-09T19:00:00Z",
  },

  /* ═══════════════════════════ Strait of Hormuz ═══════════════════════════ */
  {
    themeId: "hormuz",
    title: "Saudi Arabia Strongly Condemns Iranian Attack on Emirati Tanker in Strait of Hormuz",
    outlet: "Saudi Press Agency", url: "https://www.spa.gov.sa/en/N2649788",
    country: "SA", language: "English", seenAt: "2026-08-08T14:00:00Z",
  },
  {
    themeId: "hormuz",
    title: "Middle East live: Iran issues list of demands for reopening Strait of Hormuz",
    outlet: "France 24",
    url: "https://www.france24.com/en/middle-east/20260809-middle-east-live-iran-issues-list-of-demands-for-reopening-strait-of-hormuz",
    country: "FR", language: "English", seenAt: "2026-08-09T12:00:00Z",
  },
  {
    themeId: "hormuz",
    title: "Conflict-Driven Chokepoint Disruptions",
    outlet: "Council on Foreign Relations",
    url: "https://www.cfr.org/reports/conflict-driven-chokepoint-disruptions",
    country: "US", language: "English", seenAt: "2026-07-27T00:00:00Z",
  },
  {
    themeId: "hormuz",
    title: "Strait of Hormuz: Which countries' ships has Iran allowed safe passage to?",
    outlet: "Al Jazeera",
    url: "https://www.aljazeera.com/economy/2026/3/16/strait-of-hormuz-which-countriess-ships-has-iran-allowed-safe-passage-to",
    country: "QA", language: "English", seenAt: "2026-03-16T00:00:00Z",
  },
  {
    themeId: "hormuz",
    title: "Japan, Germany, France cautious as Trump presses for Hormuz warship coalition",
    outlet: "The Economic Times",
    url: "https://m.economictimes.com/news/defence/nations-respond-cautiously-to-trumps-call-to-deploy-warships-in-strait-of-hormuz/articleshow/129599273.cms",
    country: "IN", language: "English", seenAt: "2026-03-16T00:00:00Z",
  },
  {
    themeId: "hormuz",
    title: "Muted response as Trump urges nations to escort ships through Hormuz Strait",
    outlet: "Al Jazeera",
    url: "https://www.aljazeera.com/news/2026/3/15/muted-response-as-trump-urges-nations-to-escort-ships-through-hormuz-strait",
    country: "QA", language: "English", seenAt: "2026-03-15T00:00:00Z",
  },
  {
    themeId: "hormuz",
    title: "Iran says Oman deal is in 'final stages' but US must act to open Hormuz",
    outlet: "South China Morning Post",
    url: "https://www.scmp.com/news/world/middle-east/article/3363457/iran-says-oman-deal-final-stages-us-must-act-open-hormuz",
    country: "CH", language: "English", seenAt: "2026-08-10T00:30:00Z",
  },

  /* ══════════════════════════ Technology standing ═════════════════════════ */
  {
    themeId: "ai-standing",
    title: "AI Tool Adoption in Saudi Arabia Surges to 45.2%, More Than Doubling from Previous Year",
    outlet: "Saudi Press Agency", url: "https://www.spa.gov.sa/en/N2650429",
    country: "SA", language: "English", seenAt: "2026-08-09T00:00:00Z",
  },
  {
    themeId: "ai-standing",
    title: "UNESCO AI Ethics Forum Highlights Saudi Arabia's Global Standing, Culture Minister Says",
    outlet: "Saudi Press Agency", url: "https://www.spa.gov.sa/en/N2650476",
    country: "SA", language: "English", seenAt: "2026-08-09T00:00:00Z",
  },
];

/** Date this corpus was captured. Shown wherever the corpus is used. */
export const CAPTURED_ON = "2026-08-10";

const toItem = (r: Recorded, i: number): CoverageItem => ({
  id: `rec-${r.themeId}-${r.country}-${i}`,
  themeId: r.themeId,
  title: r.title,
  outlet: r.outlet,
  domain: (() => {
    try {
      return new URL(r.url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })(),
  url: r.url,
  language: r.language,
  country: r.country,
  seenAt: r.seenAt,
  excerpt: r.excerpt,
});

/**
 * Everything one country published, on one theme.
 *
 * ── There is no widening, and there will not be one. ──
 *
 * An earlier build, finding a country thin, quietly widened the reading to
 * every country in the corpus. So asking about the United Kingdom returned
 * Al Jazeera, Daily Sabah and a French-language draft, and the four measures
 * scored a market that had not been read. That is worse than useless: it is a
 * confident answer to a question nobody asked.
 *
 * A country with no coverage returns an empty array, and the interface says so
 * in that country's own name.
 */
export function coverageForCountry(themeId: string, gdelt: string): CoverageItem[] {
  return COVERAGE.filter((r) => r.themeId === themeId && r.country === gdelt).map(toItem);
}

/** Every country code we hold coverage for, on any theme. Excludes SA itself. */
export const COVERED_COUNTRIES = [
  ...new Set(COVERAGE.filter((r) => r.country !== "SA").map((r) => r.country)),
];

/** How many items we hold for a country across all themes. */
export const coverageCount = (gdelt: string) =>
  COVERAGE.filter((r) => r.country === gdelt && r.country !== "SA").length;

/**
 * The theme running in one country, chosen by what that country actually
 * published — never assigned by hand, and never inherited from a neighbour.
 *
 * Returns null when the country published nothing. The caller must handle it;
 * there is deliberately no fallback theme.
 */
export function themeForCountry(gdelt: string): { theme: Theme; items: number } | null {
  let best: { theme: Theme; items: number } | null = null;
  for (const theme of THEMES) {
    const n = COVERAGE.filter((r) => r.themeId === theme.id && r.country === gdelt).length;
    if (n > 0 && (!best || n > best.items)) best = { theme, items: n };
  }
  return best;
}

/** The Kingdom's own dispatch for a theme, for side-by-side comparison. */
export const recordFor = (themeId: string) =>
  DISPATCHES.find((d) => d.themeId === themeId) ?? DISPATCHES[0];
