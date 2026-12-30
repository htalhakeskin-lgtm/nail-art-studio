/**
 * "Hizmet bul" (REQ-025): at most four questions, kept in the address (`?istek=&tirnak=…`), and
 * a fixed set of rules instead of scores, so every answer can be explained in one sentence.
 */
export const questions = [
  {
    key: "istek",
    title: "Ne yaptırmak istiyorsunuz?",
    options: [
      { value: "renk", label: "Kalıcı renk", hint: "Haftalarca bozulmayan oje" },
      { value: "bakim", label: "Yalnızca bakım", hint: "Renksiz, temiz ve düzenli tırnak" },
      { value: "desen", label: "Desen ve çizim", hint: "El boyaması, krom, taş" },
      { value: "uzunluk", label: "Daha uzun tırnak", hint: "Kendi tırnağım kısa kalıyor" },
      { value: "cikarma", label: "Eskisini çıkartmak", hint: "Üzerimde oje ya da protez var" },
    ],
  },
  {
    key: "yer",
    title: "El mi, ayak mı?",
    options: [
      { value: "el", label: "El", hint: "" },
      { value: "ayak", label: "Ayak", hint: "" },
      { value: "ikisi", label: "İkisi birden", hint: "" },
    ],
  },
  {
    key: "tirnak",
    title: "Tırnaklarınız şu an nasıl?",
    options: [
      { value: "saglam", label: "Sağlam", hint: "Kolay kırılmıyor" },
      { value: "kirilgan", label: "Kırılgan ya da ince", hint: "Uzamadan kırılıyor" },
      { value: "dolgulu", label: "Jel ya da protez var", hint: "Dipten boşluk açıldı" },
    ],
  },
  {
    key: "sure",
    title: "Ne kadar vaktiniz var?",
    options: [
      { value: "kisa", label: "Bir saat kadar", hint: "Öğle arasına sığsın" },
      { value: "rahat", label: "Vaktim var", hint: "Süre önemli değil" },
    ],
  },
] as const;

export type QuestionKey = (typeof questions)[number]["key"];
export type Answers = Partial<Record<QuestionKey, string>>;

/** Keeps only known answers; an unknown value counts as "not answered". */
export function parseAnswers(params: Partial<Record<string, string>>): Answers {
  const answers: Answers = {};
  for (const { key, options } of questions) {
    const value = options.find((option) => option.value === params[key])?.value;
    if (value) answers[key] = value;
  }
  return answers;
}

/** Questions this visitor needs: removal and lengthening settle some of them. */
export function questionsFor(answers: Answers): (typeof questions)[number][] {
  const skip = new Set<QuestionKey>();
  if (answers.istek === "cikarma")
    ["yer", "tirnak", "sure"].forEach((key) => skip.add(key as QuestionKey));
  if (answers.istek === "desen" || answers.istek === "uzunluk") skip.add("yer");
  if (answers.istek === "uzunluk") skip.add("sure");
  if (answers.yer === "ayak") skip.add("tirnak");
  return questions.filter((question) => !skip.has(question.key));
}

export const nextQuestion = (answers: Answers): (typeof questions)[number] | null =>
  questionsFor(answers).find((question) => !answers[question.key]) ?? null;

type Pick = { slug: string; reason: string };

function candidates({ istek, yer, tirnak }: Answers): Pick[] {
  const both: Pick = {
    slug: "manikur-ve-pedikur-bir-arada-kalici-oje-ile-uzun-bakim",
    reason: "El ve ayak tek seansta biter, iki ayrı randevu gerekmez.",
  };
  const removal: Pick = {
    slug: "kalici-oje-cikarma-ve-bakim",
    reason: "Eski uygulama kazınmadan, tırnağı inceltmeden çıkar.",
  };
  const bareCare: Pick = {
    slug: "ojesiz-bakim-manikuru",
    reason: "Renk yok, parlaklık da istemezseniz mat bırakılır; yalnızca düzenli tırnak.",
  };
  const gel: Pick = {
    slug: "jel-guclendirme",
    reason: "İnce tırnağın üstüne destek katmanı kurar, kırılmadan uzamasına izin verir.",
  };
  const talk: Pick = {
    slug: "ozel-tasarim-danismanligi",
    reason: "Aklınızdaki fikri önce konuşup çizeriz, süreyi birlikte belirleriz.",
  };
  switch (istek) {
    case "cikarma":
      return [
        removal,
        { ...bareCare, reason: "Çıkarmadan sonra tırnağı toparlayıp bir süre dinlendirir." },
        { slug: "kalici-oje", reason: "Hemen yeni bir renk istiyorsanız aynı güne eklenebilir." },
      ];
    case "uzunluk":
      return tirnak === "dolgulu"
        ? [
            {
              slug: "protez-tirnak-dolgu",
              reason: "Var olan protezin dibi doldurulur, baştan yapmak gerekmez.",
            },
            {
              slug: "protez-tirnak",
              reason: "Biçimi tümüyle değiştirmek isterseniz baştan kurulur.",
            },
            removal,
          ]
        : [
            {
              slug: "protez-tirnak",
              reason: "İstediğiniz boy ve biçim ilk seansta elde edilir.",
            },
            { ...gel, reason: "Kendi tırnağınızı uzatmayı tercih ederseniz ona destek olur." },
            talk,
          ];
    case "desen":
      return [
        {
          slug: "el-boyamasi-nail-art",
          reason: "Desen fırçayla, size göre çizilir; tek parmak da olur on parmak da.",
        },
        {
          slug: "krom-ve-sim-efekt",
          reason: "Çizim olmadan dikkat çeken bir yüzey: krom, sim ya da metalik.",
        },
        ...(tirnak === "kirilgan"
          ? [gel]
          : tirnak === "dolgulu"
            ? [
                {
                  slug: "jel-dolgu",
                  reason: "Önce dipteki boşluk doldurulur, desen onun üstüne gelir.",
                },
              ]
            : []),
        { slug: "tas-ve-aksesuar", reason: "Sade bir zemine birkaç küçük vurgu ekler." },
        talk,
      ];
    case "bakim":
      if (yer === "ayak")
        return [
          { slug: "pedikur", reason: "Tırnak, topuk ve cilt bakımı birlikte yapılır." },
          {
            slug: "ayak-kalici-oje",
            reason: "Bakımın üstüne haftalarca kalan bir renk ister misiniz?",
          },
          { ...both, reason: "Elleri de aynı seansa katar." },
        ];
      if (yer === "ikisi")
        return [
          { slug: "pedikur", reason: "Ayak bakımı bu seansta tamamlanır." },
          {
            ...bareCare,
            reason: "Eller için renksiz bakım; aynı güne ikinci randevu olarak eklenir.",
          },
          { ...both, reason: "Renk de isterseniz el ve ayak tek seansta biter." },
        ];
      return [
        ...(tirnak === "dolgulu"
          ? [{ ...removal, reason: "Bakımdan önce üzerindeki katman zarar vermeden çıkmalı." }]
          : []),
        bareCare,
        ...(tirnak === "kirilgan" ? [gel] : []),
        { slug: "spa-manikur", reason: "Kuru ciltte peeling ve maske ile daha derin bakım." },
        { slug: "klasik-manikur", reason: "Bakımın sonuna normal oje de sürülebilir." },
      ];
    default:
      if (yer === "ayak")
        return [
          {
            slug: "ayak-kalici-oje",
            reason: "Ayakta renk haftalarca aynı kalır, kuruma beklenmez.",
          },
          { slug: "pedikur", reason: "Önce bakım, sonra isterseniz renk." },
          both,
        ];
      if (yer === "ikisi")
        return [
          both,
          {
            slug: "kalici-oje",
            reason: "Yalnızca elleri bugün, ayakları sonra yaptırabilirsiniz.",
          },
          { slug: "ayak-kalici-oje", reason: "Yalnızca ayak için, daha kısa sürer." },
        ];
      if (tirnak === "dolgulu")
        return [
          { slug: "jel-dolgu", reason: "Dipteki boşluk dolar, rengi de aynı seansta yenilenir." },
          { ...removal, reason: "Katmandan tümüyle kurtulmak isterseniz ilk adım budur." },
          { slug: "protez-tirnak-dolgu", reason: "Üzerinizdeki protez ise doğru hizmet budur." },
        ];
      return [
        ...(tirnak === "kirilgan" ? [gel] : []),
        { slug: "kalici-oje", reason: "Kurutma beklemeden çıkarsınız, renk iki üç hafta kalır." },
        { slug: "french-kalici-oje", reason: "Tek renk yerine ince bir çizgi isterseniz." },
        { slug: "krom-ve-sim-efekt", reason: "Aynı sürede daha parlak, daha iddialı bir yüzey." },
      ];
  }
}

const SHORT_VISIT_MINUTES = 75;

/** One main suggestion and up to two others, only from services on the site right now. */
export function recommend<S extends { slug: string; durationMinutes: number }>(
  answers: Answers,
  services: readonly S[],
): { service: S; reason: string }[] {
  const found = candidates(answers).flatMap(({ slug, reason }) => {
    const service = services.find((item) => item.slug === slug);
    return service ? [{ service, reason }] : [];
  });
  const ordered =
    answers.sure === "kisa"
      ? [
          ...found.filter(({ service }) => service.durationMinutes <= SHORT_VISIT_MINUTES),
          ...found.filter(({ service }) => service.durationMinutes > SHORT_VISIT_MINUTES),
        ]
      : found;
  return ordered.slice(0, 3);
}
