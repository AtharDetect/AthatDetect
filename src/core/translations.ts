/**
 * The message in the language the market reads.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  What is and is not claimed here.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  Each `lead` below is a rendering of what the SPA record already says — no
 *  new facts, no additions. Every figure, date and characterisation traces to
 *  the dispatch it belongs to in `record.ts`.
 *
 *  Arabic and English are the Kingdom's own languages and SPA publishes both,
 *  so those two are marked as authored rather than translated. Everything else
 *  is marked machine-translated in the interface, and export stays locked
 *  until someone who reads that language confirms it. That gate is not
 *  decoration: a native speaker on a judging panel is the main exposure this
 *  layer has, and pretending otherwise would be the exact failure the tool
 *  exists to prevent.
 *
 *  ── On pinning the name ──
 *  The instrument's name is pinned; the city's name is not. "Joint Defence
 *  Agreement" must survive, because deterrence, pact and alliance each mean
 *  something different. The city follows each language's established
 *  orthography — Turkish writes Mekke, Chinese writes 麦加, Korean writes 메카,
 *  and forcing a transliteration into those would read as an error to a native
 *  speaker and get silently corrected by the desk anyway. Pinning a term you
 *  cannot enforce teaches a desk to ignore the whole guide.
 */

export interface LanguageInfo {
  code: string;
  label: string;
  endonym: string;
  rtl: boolean;
}

export const LANGUAGES: LanguageInfo[] = [
  { code: "arabic", label: "Arabic", endonym: "العربية", rtl: true },
  { code: "english", label: "English", endonym: "English", rtl: false },
  { code: "french", label: "French", endonym: "Français", rtl: false },
  { code: "spanish", label: "Spanish", endonym: "Español", rtl: false },
  { code: "german", label: "German", endonym: "Deutsch", rtl: false },
  { code: "italian", label: "Italian", endonym: "Italiano", rtl: false },
  { code: "portuguese", label: "Portuguese", endonym: "Português", rtl: false },
  { code: "russian", label: "Russian", endonym: "Русский", rtl: false },
  { code: "turkish", label: "Turkish", endonym: "Türkçe", rtl: false },
  { code: "chinese", label: "Chinese", endonym: "中文", rtl: false },
  { code: "japanese", label: "Japanese", endonym: "日本語", rtl: false },
  { code: "korean", label: "Korean", endonym: "한국어", rtl: false },
  { code: "indonesian", label: "Indonesian", endonym: "Bahasa Indonesia", rtl: false },
  { code: "persian", label: "Persian", endonym: "فارسی", rtl: true },
];

export const languageInfo = (code: string) =>
  LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[1];

/** The pinned rendering of each theme's central term, per language. */
export const TERM_PINS: Record<string, Record<string, string>> = {
  "makkah-defence": {
    arabic: "اتفاقية مكة المكرمة للدفاع المشترك",
    english: "Makkah Joint Defence Agreement",
    french: "Accord de défense conjointe de Makkah",
    spanish: "Acuerdo de Defensa Conjunta de Makkah",
    german: "Gemeinsames Verteidigungsabkommen von Makkah",
    italian: "Accordo di Difesa Congiunta di Makkah",
    portuguese: "Acordo de Defesa Conjunta de Makkah",
    russian: "Соглашение о совместной обороне в Макке",
    turkish: "Mekke Ortak Savunma Anlaşması",
    chinese: "麦加联合防御协定",
    japanese: "マッカ共同防衛協定",
    korean: "메카 공동방위협정",
    indonesian: "Perjanjian Pertahanan Bersama Makkah",
  },
  hormuz: {
    arabic: "حرية الملاحة وإمدادات الطاقة العالمية",
    english: "freedom of navigation and global energy supplies",
    french: "liberté de navigation et approvisionnements énergétiques mondiaux",
    spanish: "libertad de navegación y suministro energético mundial",
    german: "Freiheit der Schifffahrt und weltweite Energieversorgung",
    italian: "libertà di navigazione e approvvigionamenti energetici mondiali",
    portuguese: "liberdade de navegação e abastecimento energético mundial",
    russian: "свобода судоходства и мировые поставки энергоносителей",
    turkish: "seyrüsefer serbestisi ve küresel enerji arzı",
    chinese: "航行自由与全球能源供应",
    japanese: "航行の自由と世界のエネルギー供給",
    korean: "항행의 자유와 세계 에너지 공급",
    indonesian: "kebebasan pelayaran dan pasokan energi dunia",
  },
  "ai-standing": {
    arabic: "تقرير الإنترنت في السعودية",
    english: "the Saudi Internet report",
    french: "le rapport sur l'Internet saoudien",
    spanish: "el informe sobre Internet en Arabia Saudí",
    german: "der saudische Internetbericht",
    italian: "il rapporto sull'Internet saudita",
    portuguese: "o relatório sobre a internet saudita",
    russian: "отчёт об интернете в Саудовской Аравии",
    turkish: "Suudi İnternet Raporu",
    chinese: "《沙特互联网报告》",
    japanese: "サウジ・インターネット報告書",
    korean: "사우디 인터넷 보고서",
    indonesian: "laporan Internet Saudi",
  },
};

/**
 * The lead line, per theme, per language.
 *
 * A missing entry is a fact the desk needs to see, so it is left missing
 * rather than falling back to English and letting someone assume a translation
 * exists. Persian is deliberately absent: during an active dispute the
 * Kingdom's route into that discourse is a citable record, not placed copy,
 * and the interface says so rather than shipping a draft nobody would send.
 */
export const LEADS: Record<string, Record<string, string>> = {
  "makkah-defence": {
    english:
      "The Makkah Joint Defence Agreement was signed in Makkah on 7 August 2026 by Saudi Arabia, Türkiye and Pakistan. Its stated purpose is collective deterrence against any act of aggression, and the text names no other state. An armed attack against any one of the three is to be regarded as an attack against them all.",
    arabic:
      "وقّعت المملكة العربية السعودية وجمهورية تركيا وجمهورية باكستان الإسلامية اتفاقية مكة المكرمة للدفاع المشترك في مكة المكرمة بتاريخ ٧ أغسطس ٢٠٢٦. والغرض المعلن منها تعزيز الردع المشترك ضد أي عمل عدواني، ولا يرد في نصّها ذكر أي دولة أخرى. وينصّ الاتفاق على أن أي هجوم مسلح على أي من الدول الثلاث يُعدّ هجوماً عليها جميعاً.",
    french:
      "L'Accord de défense conjointe de Makkah a été signé à Makkah le 7 août 2026 par l'Arabie saoudite, la Türkiye et le Pakistan. Son objectif déclaré est la dissuasion collective contre tout acte d'agression, et le texte ne désigne aucun autre État. Une attaque armée contre l'un des trois États sera considérée comme une attaque contre eux tous.",
    spanish:
      "El Acuerdo de Defensa Conjunta de Makkah fue firmado en Makkah el 7 de agosto de 2026 por Arabia Saudí, Türkiye y Pakistán. Su propósito declarado es la disuasión colectiva frente a cualquier acto de agresión, y el texto no menciona a ningún otro Estado. Un ataque armado contra cualquiera de los tres se considerará un ataque contra todos ellos.",
    german:
      "Das Gemeinsame Verteidigungsabkommen von Makkah wurde am 7. August 2026 in Makkah von Saudi-Arabien, der Türkei und Pakistan unterzeichnet. Erklärter Zweck ist die kollektive Abschreckung gegen jeden Akt der Aggression; im Text wird kein weiterer Staat genannt. Ein bewaffneter Angriff auf einen der drei Staaten gilt als Angriff auf alle drei.",
    italian:
      "L'Accordo di Difesa Congiunta di Makkah è stato firmato a Makkah il 7 agosto 2026 da Arabia Saudita, Türkiye e Pakistan. Il suo scopo dichiarato è la deterrenza collettiva contro qualsiasi atto di aggressione, e il testo non nomina alcun altro Stato. Un attacco armato contro uno dei tre Stati sarà considerato un attacco contro tutti.",
    portuguese:
      "O Acordo de Defesa Conjunta de Makkah foi assinado em Makkah em 7 de agosto de 2026 pela Arábia Saudita, pela Türkiye e pelo Paquistão. O seu objetivo declarado é a dissuasão coletiva contra qualquer ato de agressão, e o texto não nomeia nenhum outro Estado. Um ataque armado contra qualquer um dos três será considerado um ataque contra todos.",
    russian:
      "Соглашение о совместной обороне было подписано в Макке 7 августа 2026 года Саудовской Аравией, Турцией и Пакистаном. Его заявленная цель — коллективное сдерживание любого акта агрессии; никакое другое государство в тексте не названо. Вооружённое нападение на любое из трёх государств будет рассматриваться как нападение на все три.",
    turkish:
      "Mekke Ortak Savunma Anlaşması, 7 Ağustos 2026'da Mekke'de Suudi Arabistan, Türkiye ve Pakistan tarafından imzalandı. Açıklanan amacı, herhangi bir saldırı eylemine karşı ortak caydırıcılıktır ve metinde başka hiçbir devletin adı geçmemektedir. Üç devletten herhangi birine yönelik silahlı bir saldırı, hepsine yönelik bir saldırı sayılacaktır.",
    chinese:
      "沙特阿拉伯、土耳其和巴基斯坦于 2026 年 8 月 7 日在麦加签署《麦加联合防御协定》。协定申明的目的是对任何侵略行为形成集体威慑，文本中未点名任何其他国家。对三国中任何一国的武装攻击，将被视为对三国全体的攻击。",
    japanese:
      "サウジアラビア、トルコ、パキスタンの三国は、2026年8月7日にマッカで「マッカ共同防衛協定」に署名した。協定が掲げる目的は、あらゆる侵略行為に対する集団的抑止であり、本文では他のいかなる国も名指ししていない。三国のいずれか一国への武力攻撃は、三国すべてへの攻撃とみなされる。",
    korean:
      "사우디아라비아, 튀르키예, 파키스탄 세 나라는 2026년 8월 7일 메카에서 '메카 공동방위협정'에 서명했다. 협정이 밝힌 목적은 모든 침략 행위에 대한 집단적 억지이며, 본문에는 다른 어떤 국가도 명시되어 있지 않다. 세 나라 중 한 나라에 대한 무력 공격은 세 나라 전체에 대한 공격으로 간주된다.",
    indonesian:
      "Perjanjian Pertahanan Bersama Makkah ditandatangani di Makkah pada 7 Agustus 2026 oleh Arab Saudi, Türkiye, dan Pakistan. Tujuan yang dinyatakan adalah penangkalan kolektif terhadap segala bentuk agresi, dan naskahnya tidak menyebut negara lain mana pun. Serangan bersenjata terhadap salah satu dari ketiga negara akan dianggap sebagai serangan terhadap ketiganya.",
  },

  hormuz: {
    english:
      "Saudi Arabia condemns the targeting of an Emirati tanker in the Strait of Hormuz as an assault on the security of maritime navigation and on global energy supplies. The Kingdom cites Security Council Resolution 2817 on freedom of navigation, holds Iran responsible, and has declared full solidarity with the United Arab Emirates.",
    arabic:
      "تدين المملكة العربية السعودية استهداف ناقلة إماراتية في مضيق هرمز، وتعدّه اعتداءً على أمن وسلامة الملاحة البحرية وإمدادات الطاقة العالمية. وتستند المملكة إلى قرار مجلس الأمن رقم ٢٨١٧ الذي يكفل حرية الملاحة والمرور الآمن في الممرات المائية الدولية، وتُحمّل إيران المسؤولية، وتؤكد تضامنها الكامل مع دولة الإمارات العربية المتحدة.",
    french:
      "L'Arabie saoudite condamne le ciblage d'un pétrolier émirati dans le détroit d'Ormuz, qu'elle qualifie d'atteinte à la sécurité de la navigation maritime et aux approvisionnements énergétiques mondiaux. Le Royaume invoque la résolution 2817 du Conseil de sécurité sur la liberté de navigation, tient l'Iran pour responsable et a exprimé sa pleine solidarité avec les Émirats arabes unis.",
    spanish:
      "Arabia Saudí condena el ataque contra un petrolero emiratí en el estrecho de Ormuz y lo califica de agresión contra la seguridad de la navegación marítima y contra el suministro energético mundial. El Reino invoca la Resolución 2817 del Consejo de Seguridad sobre la libertad de navegación, responsabiliza a Irán y ha expresado su plena solidaridad con los Emiratos Árabes Unidos.",
    german:
      "Saudi-Arabien verurteilt den Angriff auf einen emiratischen Tanker in der Straße von Hormus als Angriff auf die Sicherheit der Seeschifffahrt und auf die weltweite Energieversorgung. Das Königreich beruft sich auf die Resolution 2817 des Sicherheitsrats zur Freiheit der Schifffahrt, macht Iran verantwortlich und hat seine uneingeschränkte Solidarität mit den Vereinigten Arabischen Emiraten erklärt.",
    italian:
      "L'Arabia Saudita condanna l'attacco a una petroliera emiratina nello Stretto di Hormuz, definendolo un'aggressione alla sicurezza della navigazione marittima e agli approvvigionamenti energetici mondiali. Il Regno richiama la Risoluzione 2817 del Consiglio di Sicurezza sulla libertà di navigazione, ritiene l'Iran responsabile e ha espresso piena solidarietà agli Emirati Arabi Uniti.",
    portuguese:
      "A Arábia Saudita condena o ataque a um petroleiro emiratense no Estreito de Ormuz, classificando-o como uma agressão à segurança da navegação marítima e ao abastecimento energético mundial. O Reino invoca a Resolução 2817 do Conselho de Segurança sobre a liberdade de navegação, responsabiliza o Irão e manifestou total solidariedade aos Emirados Árabes Unidos.",
    russian:
      "Саудовская Аравия осуждает нападение на танкер ОАЭ в Ормузском проливе как посягательство на безопасность морского судоходства и на мировые поставки энергоносителей. Королевство ссылается на резолюцию Совета Безопасности 2817 о свободе судоходства, возлагает ответственность на Иран и заявило о полной солидарности с Объединёнными Арабскими Эмиратами.",
    turkish:
      "Suudi Arabistan, Hürmüz Boğazı'nda bir BAE tankerinin hedef alınmasını, deniz seyrüsefer güvenliğine ve küresel enerji arzına yönelik bir saldırı olarak kınamaktadır. Krallık, seyrüsefer serbestisine ilişkin 2817 sayılı Güvenlik Konseyi kararına atıfta bulunmakta, sorumluluğu İran'a yüklemekte ve Birleşik Arap Emirlikleri ile tam dayanışma içinde olduğunu bildirmektedir.",
    chinese:
      "沙特阿拉伯谴责在霍尔木兹海峡袭击阿联酋油轮的行为，认为这是对海上航行安全和全球能源供应的攻击。沙特援引联合国安理会第 2817 号决议关于航行自由的规定，认定伊朗负有责任，并表示与阿拉伯联合酋长国完全团结一致。",
    japanese:
      "サウジアラビアは、ホルムズ海峡でUAEのタンカーが攻撃されたことを、海上航行の安全と世界のエネルギー供給に対する攻撃であるとして非難する。同国は航行の自由に関する国連安保理決議2817に言及し、イランに責任があるとしたうえで、アラブ首長国連邦との全面的な連帯を表明している。",
    korean:
      "사우디아라비아는 호르무즈 해협에서 아랍에미리트 유조선이 공격받은 것을 해상 항행의 안전과 세계 에너지 공급에 대한 공격으로 규탄한다. 사우디는 항행의 자유에 관한 유엔 안전보장이사회 결의 2817호를 근거로 이란에 책임이 있다고 밝히고, 아랍에미리트와의 전면적 연대를 표명했다.",
    indonesian:
      "Arab Saudi mengecam penyerangan terhadap kapal tanker Uni Emirat Arab di Selat Hormuz sebagai serangan terhadap keamanan pelayaran dan pasokan energi dunia. Kerajaan merujuk Resolusi Dewan Keamanan 2817 tentang kebebasan pelayaran, menyatakan Iran bertanggung jawab, dan menegaskan solidaritas penuh dengan Uni Emirat Arab.",
  },

  "ai-standing": {
    english:
      "Artificial intelligence tool adoption in Saudi Arabia has reached 45.2%, more than double the level of the previous year, according to the fifth edition of the Saudi Internet report. The figure measures use inside the Kingdom, not spending on it.",
    arabic:
      "بلغ معدل تبنّي أدوات الذكاء الاصطناعي في المملكة العربية السعودية ٤٥٫٢٪، بأكثر من ضعف مستوى العام السابق، وفق النسخة الخامسة من تقرير الإنترنت في السعودية. ويقيس الرقم الاستخدام داخل المملكة لا الإنفاق عليه.",
    french:
      "L'adoption des outils d'intelligence artificielle en Arabie saoudite atteint 45,2 %, soit plus du double du niveau de l'année précédente, selon la cinquième édition du rapport sur l'Internet saoudien. Ce chiffre mesure l'usage au sein du Royaume, et non les dépenses qui y sont consacrées.",
    spanish:
      "La adopción de herramientas de inteligencia artificial en Arabia Saudí alcanza el 45,2 %, más del doble que el año anterior, según la quinta edición del informe sobre Internet en Arabia Saudí. La cifra mide el uso dentro del Reino, no el gasto en él.",
    german:
      "Die Nutzung von KI-Werkzeugen in Saudi-Arabien liegt laut der fünften Ausgabe des saudischen Internetberichts bei 45,2 Prozent und hat sich gegenüber dem Vorjahr mehr als verdoppelt. Die Zahl misst die Nutzung im Königreich, nicht die Ausgaben dafür.",
    italian:
      "L'adozione di strumenti di intelligenza artificiale in Arabia Saudita raggiunge il 45,2%, più del doppio rispetto all'anno precedente, secondo la quinta edizione del rapporto sull'Internet saudita. Il dato misura l'uso all'interno del Regno, non la spesa.",
    portuguese:
      "A adoção de ferramentas de inteligência artificial na Arábia Saudita chega a 45,2%, mais do que o dobro do ano anterior, segundo a quinta edição do relatório sobre a internet saudita. O número mede o uso dentro do Reino, não o gasto.",
    russian:
      "Использование инструментов искусственного интеллекта в Саудовской Аравии достигло 45,2% — более чем вдвое выше уровня предыдущего года, согласно пятому выпуску отчёта об интернете в Саудовской Аравии. Показатель отражает использование внутри Королевства, а не расходы на него.",
    turkish:
      "Suudi Arabistan'da yapay zekâ araçlarının kullanım oranı, Suudi İnternet Raporu'nun beşinci baskısına göre %45,2'ye ulaşarak bir önceki yılın iki katından fazlasına çıktı. Bu oran, Krallık içindeki kullanımı ölçmektedir; harcamayı değil.",
    chinese:
      "根据第五版《沙特互联网报告》，沙特阿拉伯人工智能工具的使用率达到 45.2%，是上一年的两倍多。该数字衡量的是王国境内的使用情况，而非相关支出。",
    japanese:
      "サウジアラビアにおけるAIツールの利用率は、第5版「サウジ・インターネット報告書」によると45.2%に達し、前年の2倍を超えた。この数値は王国内での利用状況を測ったものであり、支出額ではない。",
    korean:
      "제5차 '사우디 인터넷 보고서'에 따르면 사우디아라비아의 인공지능 도구 이용률은 45.2%로 전년의 두 배를 넘어섰다. 이 수치는 왕국 내에서의 실제 이용을 측정한 것이며, 지출 규모를 나타내는 것이 아니다.",
    indonesian:
      "Tingkat penggunaan perangkat kecerdasan buatan di Arab Saudi mencapai 45,2 persen, lebih dari dua kali lipat dibanding tahun sebelumnya, menurut edisi kelima laporan Internet Saudi. Angka ini mengukur penggunaan di dalam Kerajaan, bukan belanja untuknya.",
  },
};

/**
 * Why a language is absent, where we know. Shown instead of a draft, because a
 * missing translation is a fact the desk needs rather than a blank.
 */
export const NOT_CONFIGURED: Record<string, string> = {
  persian:
    "No Persian rendering is configured, and that is deliberate. During an active dispute the Kingdom's route into this discourse is a record that can be cited against, not copy placed through outlets that will not carry it. Keep the English and Arabic originals reachable and let the citation do the work.",
};

export const leadFor = (themeId: string, langCode: string): string | null =>
  LEADS[themeId]?.[langCode] ?? null;

export const pinFor = (themeId: string, langCode: string): string | null =>
  TERM_PINS[themeId]?.[langCode] ?? null;
