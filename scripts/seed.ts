/**
 * Demo data (04-veri §11, 17-icerik-ve-demo-verisi). Deterministic and idempotent:
 * running it twice gives the same result. Dates are relative to "today" so the demo
 * always looks alive. Run with: pnpm db:seed   (tsx --conditions=react-server)
 *
 * `--deploy` is the step inside `vercel-build` (K-53): it only works on the production
 * deployment of a demo (DEMO_MODE=true) and does nothing anywhere else.
 */
import { loadEnvConfig } from "@next/env";

// Load .env.local before any module that validates the environment is imported.
loadEnvConfig(process.cwd());

async function main() {
  const { env } = await import("@/lib/env");
  if (process.argv.includes("--deploy")) {
    const isProductionDemo = env.DEMO_MODE && process.env.VERCEL_ENV === "production";
    if (!isProductionDemo) {
      console.log("Tohum atlandı: yalnızca demo sitenin yayın ortamında çalışır.");
      return;
    }
  }
  const { db } = await import("@/server/db/client");
  const {
    accounts,
    appointments,
    consentRecords,
    contentBlocks,
    faqs,
    galleryItems,
    guides,
    leads,
    services,
    siteSettings,
    staff,
    polishColors,
    testimonials,
    timeOff,
    users,
    waitlistEntries,
  } = await import("@/server/db/schema");
  const booking = await import("@/features/booking/domain/availability");
  const bookingTime = await import("@/features/booking/domain/time");
  const { generateAppointmentCode } = await import("@/features/booking/domain/code");
  const { contentBlockDefaults } = await import("@/content/content-blocks");
  const { seedFaqs } = await import("@/content/faqs");
  const { seedGalleryItems } = await import("@/content/gallery");
  const { encodeDesign } = await import("@/features/designer/domain/design");
  const { seedGuides } = await import("@/content/guides");
  const { seedServices } = await import("@/content/services");
  const { seedTestimonials } = await import("@/content/testimonials");
  const { seedColors } = await import("@/content/colors");
  const { demoImages } = await import("@/content/demo-images");
  const { and, count, eq, inArray, like, lt, sql } = await import("drizzle-orm");
  const { newId } = await import("@/server/db/columns");
  const { siteDefaults } = await import("@/config/site-defaults");
  const { hashPassword } = await import("better-auth/crypto");

  /** Small deterministic PRNG (mulberry32) so every reset produces the same demo. */
  function random(seed: number) {
    let state = seed;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = random(20261016);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(rand() * items.length)] as T;
  const daysAgo = (days: number, hour = 10) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - days);
    date.setUTCHours(hour - 3, Math.floor(rand() * 60), 0, 0); // hour in Istanbul time
    return date;
  };

  async function seedSettings() {
    await db
      .insert(siteSettings)
      .values({ id: "singleton", ...siteDefaults })
      .onConflictDoNothing();
    // The column came later: a site set up before it gets the ready text, switched off.
    await db
      .update(siteSettings)
      .set({ announcement: siteDefaults.announcement })
      .where(sql`${siteSettings.announcement} = '{}'::jsonb`);
  }

  async function seedDemoAdmin() {
    if (!env.DEMO_MODE || !env.DEMO_ADMIN_EMAIL || !env.DEMO_ADMIN_PASSWORD) return;
    const userId = newId();
    const inserted = await db
      .insert(users)
      .values({
        id: userId,
        name: "Bahadır Karasu",
        email: env.DEMO_ADMIN_EMAIL,
        emailVerified: true,
        role: "owner",
      })
      .onConflictDoNothing()
      .returning({ id: users.id });
    if (inserted.length === 0) return; // already there
    await db.insert(accounts).values({
      id: newId(),
      userId,
      accountId: userId,
      providerId: "credential",
      password: await hashPassword(env.DEMO_ADMIN_PASSWORD),
    });
  }

  async function seedContentBlocks() {
    // Rows the owner has edited in the panel are kept; untouched demo rows follow the file.
    const rows = Object.entries(contentBlockDefaults).map(([key, value]) => ({ key, value }));
    await db.insert(contentBlocks).values(rows).onConflictDoNothing();
    if (!env.DEMO_MODE) return;
    for (const { key, value } of rows)
      await db
        .update(contentBlocks)
        .set({ value, updatedAt: sql`${contentBlocks.createdAt}` })
        .where(
          and(eq(contentBlocks.key, key), eq(contentBlocks.updatedAt, contentBlocks.createdAt)),
        );
  }

  async function seedFaqRows() {
    // Only into an empty table: re-running the seed never duplicates or overwrites panel edits.
    const [existing] = await db.select({ value: count() }).from(faqs);
    if ((existing?.value ?? 0) > 0) return;
    const orders = new Map<string, number>();
    await db.insert(faqs).values(
      seedFaqs.map((faq) => {
        const sortOrder = (orders.get(faq.category) ?? 0) + 10;
        orders.set(faq.category, sortOrder);
        return { ...faq, isVisible: faq.isVisible ?? true, sortOrder };
      }),
    );
  }

  /**
   * Seed answers that changed with a later slice are updated only if the owner never edited
   * them (the stored text still equals the old default): panel edits always win.
   */
  async function refreshUntouchedFaqs() {
    const replaced = [
      {
        question: "Randevumu nasıl alırım?",
        previous:
          "WhatsApp'tan yazmanız ya da aramanız yeterli; uygun saatleri birlikte belirleriz. Yaptırmak istediğiniz tasarımın fotoğrafını da ekleyebilirsiniz.",
      },
    ];
    for (const { question, previous } of replaced) {
      const current = seedFaqs.find((faq) => faq.question === question);
      if (!current) continue;
      await db
        .update(faqs)
        .set({ answer: current.answer })
        .where(and(eq(faqs.question, question), eq(faqs.answer, previous)));
    }
    // The hidden "not yet" answer became a page (D-15).
    const gift = seedFaqs.find((faq) => faq.question === "Hediye kartı var mı?");
    if (gift)
      await db
        .update(faqs)
        .set({ question: gift.question, answer: gift.answer, isVisible: true })
        .where(
          and(
            eq(faqs.question, "Hediye çeki var mı?"),
            eq(faqs.answer, "Şu an hediye çeki sunmuyoruz; yakında burada duyuracağız."),
          ),
        );
  }

  /**
   * Demo rows follow the current release (K-45): missing ones are added, and a row is refreshed
   * only while nobody has touched it (updated_at still equals created_at, which the refresh keeps
   * that way). Outside the demo a filled table is left alone.
   */
  const mayFill = (rows: number) => rows === 0 || env.DEMO_MODE;

  async function seedGallery() {
    const [existing] = await db.select({ value: count() }).from(galleryItems);
    if (!mayFill(existing?.value ?? 0)) return;
    // Row by row so work numbers follow the listed order (BR-GLR-004).
    for (const [index, item] of seedGalleryItems.entries()) {
      const image = demoImages[item.image];
      const values = {
        slug: item.slug,
        title: item.title,
        description: item.description,
        style: item.style,
        colors: item.colors,
        length: item.length,
        technique: item.technique,
        durationMinutes: item.durationMinutes,
        imagePath: image.src,
        imageWidth: image.width,
        imageHeight: image.height,
        imageAlt: image.alt,
        creditName: image.source.creator,
        creditUrl: image.source.landingUrl,
        isRepresentative: true,
        isFeatured: item.featured ?? false,
        isPublished: item.published ?? true,
        sortOrder: (index + 1) * 10,
      };
      const [row] = await db
        .select({ id: galleryItems.id })
        .from(galleryItems)
        .where(eq(galleryItems.slug, item.slug));
      if (!row) await db.insert(galleryItems).values(values);
      else
        await db
          .update(galleryItems)
          .set({ ...values, updatedAt: sql`${galleryItems.createdAt}` })
          .where(
            and(eq(galleryItems.id, row.id), eq(galleryItems.updatedAt, galleryItems.createdAt)),
          );
    }
  }

  async function seedServiceRows() {
    const [existing] = await db.select({ value: count() }).from(services);
    if (!mayFill(existing?.value ?? 0)) return;
    const orders = new Map<string, number>();
    for (const { image, isBookable, ...service } of seedServices) {
      const sortOrder = (orders.get(service.category) ?? 0) + 10;
      orders.set(service.category, sortOrder);
      const values = {
        ...service,
        aftercare: service.aftercare || null,
        coverImagePath: demoImages[image].src,
        isBookable: isBookable ?? true,
        sortOrder,
      };
      const [row] = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.slug, service.slug));
      if (!row) await db.insert(services).values(values);
      else
        await db
          .update(services)
          .set({ ...values, updatedAt: sql`${services.createdAt}` })
          .where(and(eq(services.id, row.id), eq(services.updatedAt, services.createdAt)));
    }
  }

  async function seedTestimonialRows() {
    const [existing] = await db.select({ value: count() }).from(testimonials);
    const isEmpty = (existing?.value ?? 0) === 0;
    if (!mayFill(existing?.value ?? 0)) return;
    const serviceIds = new Map(
      (await db.select({ id: services.id, slug: services.slug }).from(services)).map((row) => [
        row.slug,
        row.id,
      ]),
    );
    for (const [index, { serviceSlug, isVisible, ...item }] of seedTestimonials.entries()) {
      const values = {
        ...item,
        serviceId: (serviceSlug && serviceIds.get(serviceSlug)) || null,
        isSample: true,
        isVisible: isVisible ?? true,
        sortOrder: (index + 1) * 10,
      };
      if (isEmpty) await db.insert(testimonials).values(values);
      else
        await db
          .update(testimonials)
          .set({ ...values, updatedAt: sql`${testimonials.createdAt}` })
          .where(
            and(
              eq(testimonials.sortOrder, values.sortOrder),
              eq(testimonials.isSample, true),
              eq(testimonials.updatedAt, testimonials.createdAt),
            ),
          );
    }
  }

  async function seedColorRows() {
    const [existing] = await db.select({ value: count() }).from(polishColors);
    if (!mayFill(existing?.value ?? 0)) return;
    for (const [index, color] of seedColors.entries()) {
      const values = { ...color, sortOrder: (index + 1) * 10 };
      const [row] = await db
        .select({ id: polishColors.id })
        .from(polishColors)
        .where(eq(polishColors.slug, color.slug));
      if (!row) await db.insert(polishColors).values(values);
      else
        await db
          .update(polishColors)
          .set({ ...values, updatedAt: sql`${polishColors.createdAt}` })
          .where(
            and(eq(polishColors.id, row.id), eq(polishColors.updatedAt, polishColors.createdAt)),
          );
    }
  }

  async function seedGuideRows() {
    const [existing] = await db.select({ value: count() }).from(guides);
    if (!mayFill(existing?.value ?? 0)) return;
    const serviceIds = new Map(
      (await db.select({ id: services.id, slug: services.slug }).from(services)).map((row) => [
        row.slug,
        row.id,
      ]),
    );
    for (const [index, item] of seedGuides.entries()) {
      const { serviceSlug, cover, isPublished = true, ...text } = item;
      const values = {
        ...text,
        coverDesign: encodeDesign(cover),
        serviceId: (serviceSlug && serviceIds.get(serviceSlug)) || null,
        isPublished,
        sortOrder: (index + 1) * 10,
      };
      const [row] = await db
        .select({ id: guides.id })
        .from(guides)
        .where(eq(guides.slug, item.slug));
      if (!row)
        await db
          .insert(guides)
          .values({ ...values, publishedAt: isPublished ? daysAgo((index + 1) * 9) : null });
      else
        await db
          .update(guides)
          .set({ ...values, updatedAt: sql`${guides.createdAt}` })
          .where(and(eq(guides.id, row.id), eq(guides.updatedAt, guides.createdAt)));
    }
  }

  /** The expert and two closures, once; then the demo's moving window of appointments. */
  async function seedBooking() {
    const { addDays, istanbulDate, istanbulDateTime } = bookingTime;
    const today = istanbulDate(new Date());
    const [existing] = await db.select({ id: staff.id }).from(staff).limit(1);
    if (existing) {
      if (env.DEMO_MODE) await seedAppointments(existing.id, today);
      return;
    }
    const [expert] = await db
      .insert(staff)
      .values({ name: "Bahadır Karasu", slug: "bahadir-karasu", title: "Nail artist" })
      .returning({ id: staff.id });
    if (!expert) return;
    await db.insert(timeOff).values([
      {
        staffId: expert.id,
        startsAt: istanbulDateTime(addDays(today, 8), "14:00"),
        endsAt: istanbulDateTime(addDays(today, 8), "17:00"),
        kind: "block" as const,
        note: "Eğitim: yeni jel tekniği",
      },
      {
        staffId: expert.id,
        startsAt: istanbulDateTime(addDays(today, 12), "00:00"),
        endsAt: istanbulDateTime(addDays(today, 13), "00:00"),
        kind: "leave" as const,
        note: "Kişisel izin",
      },
    ]);
    await seedAppointments(expert.id, today);
  }

  /**
   * Ten weeks of history and two weeks ahead (04-veri §11: relative dates). On a demo that is
   * already running only days without any appointment are filled, so the window moves with every
   * deploy and nothing a visitor booked is touched.
   */
  async function seedAppointments(staffId: string, today: string) {
    const { addDays, addMinutes, istanbulDate, istanbulDateTime } = bookingTime;
    const now = new Date();
    const demoPhone = "+90532000%";
    // Fictional rows only: yesterday's demo bookings have happened by now.
    await db
      .update(appointments)
      .set({ status: "completed", confirmedAt: sql`coalesce(${appointments.confirmedAt}, now())` })
      .where(
        and(
          inArray(appointments.status, ["pending", "confirmed"]),
          lt(appointments.endsAt, now),
          like(appointments.customerPhone, demoPhone),
        ),
      );

    const taken = await db
      .select({
        code: appointments.code,
        start: appointments.startsAt,
        end: appointments.blockedUntil,
        status: appointments.status,
      })
      .from(appointments);
    const closures = await db
      .select({ start: timeOff.startsAt, end: timeOff.endsAt })
      .from(timeOff)
      .where(eq(timeOff.staffId, staffId));
    const filledDays = new Set(taken.map((row) => istanbulDate(row.start)));
    const usedCodes = new Set(taken.map((row) => row.code));
    const busy = taken
      .filter((row) => row.status !== "cancelled")
      .map(({ start, end }) => ({ start, end }));

    const bookable = (await db.select().from(services)).filter(
      (service) => service.isActive && service.isBookable,
    );
    const works = await db.select({ id: galleryItems.id }).from(galleryItems).limit(6);
    if (bookable.length === 0) return;
    // Everyday services come up more often than the rest, and people come back.
    const popular = bookable.filter((service) =>
      ["kalici-oje", "jel-guclendirme", "el-boyamasi-nail-art", "klasik-manikur"].includes(
        service.slug,
      ),
    );
    const customers = [
      "Ayşe K.",
      "Emre Ç.",
      "Elif D.",
      "Zeynep A.",
      "Can T.",
      "Selin Ö.",
      "Deniz T.",
      "Ece Y.",
      "Burak Ş.",
      "Merve B.",
      "İpek S.",
      "Kaan R.",
      "Buse Ç.",
      "Gizem U.",
      "Mert A.",
      "Derya N.",
      "Onur V.",
      "Lale P.",
    ].map((name, index) => ({
      name,
      phone: `+905320002${String(index + 1).padStart(3, "0")}`,
      email: index % 3 === 0 ? `randevu${String(index + 1)}@example.com` : null,
    }));
    const notes = [
      "Kısa badem form, mat bitiş düşünüyorum.",
      "Gitar çalıyorum, sağ elde tırnaklar kısa kalsın.",
      "Önceki uygulamam başka bir yerde yapıldı, çıkarılacak.",
      "Galerideki çizgili tasarımın koyu renklisi.",
    ];
    const bytes = (size: number) =>
      Uint8Array.from({ length: size }, () => Math.floor(rand() * 256));
    const rules = { ...siteDefaults.booking, minLeadHours: 0, horizonDays: 120 };
    const rows: (typeof appointments.$inferInsert)[] = [];

    for (let offset = -70; offset <= 14; offset += 1) {
      const date = addDays(today, offset);
      if (filledDays.has(date)) continue;
      const context = {
        weekly: siteDefaults.openingHours
          .weekly as unknown as import("@/features/booking/domain/availability").WeeklyHours,
        rules,
        now: istanbulDateTime(addDays(today, -80), "00:00"),
        busy,
        closures,
      };
      // Weekends are fuller; the studio slowly gets busier.
      const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
      const base = weekday === 6 ? 3 : weekday === 5 ? 2 : 1;
      const perDay = offset < 0 ? base + Math.floor(rand() * 2.4) : 1 + Math.floor(rand() * 3);
      for (let index = 0; index < perDay; index += 1) {
        const service = pick(popular.length > 0 && rand() < 0.6 ? popular : bookable);
        const slots = booking.slotsForDay(context, date, service.durationMinutes);
        if (slots.length === 0) continue;
        const startsAt = pick(slots);
        const endsAt = addMinutes(startsAt, service.durationMinutes);
        const blockedUntil = addMinutes(endsAt, rules.bufferMinutes);
        const past = endsAt < now;
        const roll = rand();
        const status = past
          ? roll < 0.84
            ? "completed"
            : roll < 0.9
              ? "no_show"
              : "cancelled"
          : roll < 0.45
            ? "pending"
            : roll < 0.9
              ? "confirmed"
              : "cancelled";
        if (status !== "cancelled") busy.push({ start: startsAt, end: blockedUntil });
        let code = generateAppointmentCode(bytes);
        while (usedCodes.has(code)) code = generateAppointmentCode(bytes);
        usedCodes.add(code);
        const createdAt = new Date(
          Math.min(
            addMinutes(startsAt, -60 * 24 * (2 + Math.floor(rand() * 10))).getTime(),
            addMinutes(now, -60).getTime(),
          ),
        );
        const customer = pick(customers);
        rows.push({
          code,
          staffId,
          serviceId: service.id,
          startsAt,
          endsAt,
          blockedUntil,
          status,
          customerName: customer.name,
          customerPhone: customer.phone,
          customerEmail: customer.email,
          note: rand() < 0.25 ? pick(notes) : null,
          preferredChannel: "whatsapp",
          referenceGalleryItemId: works.length > 0 && rand() < 0.3 ? pick(works).id : null,
          source: rand() < 0.75 ? "online" : "admin",
          confirmedAt:
            status === "pending" || status === "cancelled" ? null : addMinutes(createdAt, 30),
          cancelledAt: status === "cancelled" ? addMinutes(createdAt, 45) : null,
          cancelledBy: status === "cancelled" ? (rand() < 0.5 ? "customer" : "admin") : null,
          createdAt,
        });
      }
    }
    if (rows.length > 0) await db.insert(appointments).values(rows);
  }

  async function seedLeads() {
    // Fictional people only; phones use the 000 block, e-mails example.com (17 §3).
    const names = [
      "Ayşe K.",
      "Mehmet Y.",
      "Elif D.",
      "Can T.",
      "Zeynep A.",
      "Burak Ş.",
      "Selin Ö.",
      "Emre Ç.",
    ];
    const kinds = ["contact", "contact", "callback"] as const;
    const statuses = ["new", "new", "contacted", "closed", "lost"] as const;
    const sources = ["/", "/iletisim", "/hizmetler", "/galeri"];
    const messages = [
      "Krom efektli kalıcı oje için fiyat bilgisi alabilir miyim?",
      "Protez tırnak dolgusu için bu hafta uygun saatiniz var mı?",
      "Düğün için gelin tırnağı düşünüyorum, tasarımı birlikte konuşabilir miyiz?",
      "Kendi tırnağıma jel güçlendirme yapılabilir mi, ne kadar sürer?",
      "Instagram'daki lila baby boomer tasarımın aynısını istiyorum.",
    ];
    const rows = Array.from({ length: 24 }, (_, index) => ({
      code: `TLP-${new Date().getFullYear()}-${String(index + 1).padStart(4, "0")}`,
      kind: pick(kinds),
      status: pick(statuses),
      name: pick(names),
      phone: `+90532000${String(1000 + index).slice(-4)}`,
      email: `ornek${index + 1}@example.com`,
      message: index === 3 ? "Çok uzun bir mesaj örneği: ".repeat(20) : pick(messages),
      sourcePath: pick(sources),
      utm: index % 3 === 0 ? { source: "instagram", medium: "social" } : null,
      createdAt: daysAgo(Math.floor(rand() * 90)),
    }));
    // Only into an empty table: the codes carry the year, so a re-run next year would add more.
    const [existing] = await db.select({ value: count() }).from(leads);
    if ((existing?.value ?? 0) === 0) await db.insert(leads).values(rows);
    if (env.DEMO_MODE) await seedGiftAndGroupLeads();
  }

  /** One sample of each new kind (REQ-029), once. */
  async function seedGiftAndGroupLeads() {
    const [existing] = await db
      .select({ value: count() })
      .from(leads)
      .where(inArray(leads.kind, ["gift", "group"]));
    if ((existing?.value ?? 0) > 0) return;
    const year = new Date().getFullYear();
    const { nextLeadCode } = await import("@/features/leads/domain/lead-code");
    const codes = (await db.select({ code: leads.code }).from(leads)).map((row) => row.code);
    const giftCode = nextLeadCode(codes, year);
    const groupCode = nextLeadCode([...codes, giftCode], year);
    await db.insert(leads).values([
      {
        code: giftCode,
        kind: "gift" as const,
        status: "new" as const,
        name: "Burak Ş.",
        phone: "+905320001101",
        sourcePath: "/hediye-karti",
        details: {
          recipient: "Ece",
          sender: "Burak",
          cardMessage: "İyi ki doğdun. Bir saat yalnızca sana.",
          service: "Kalıcı oje",
          cardStyle: "gece",
          delivery: "dijital",
        },
        createdAt: daysAgo(2),
      },
      {
        code: groupCode,
        kind: "group" as const,
        status: "contacted" as const,
        name: "Selin Ö.",
        phone: "+905320001102",
        message: "Dört kişiyiz, ikimiz yalnızca bakım istiyor.",
        sourcePath: "/grup-randevusu",
        details: {
          occasion: "dogum-gunu",
          people: "4",
          date: bookingTime.addDays(bookingTime.istanbulDate(new Date()), 16),
          dayPart: "afternoon",
        },
        createdAt: daysAgo(4),
      },
    ]);
  }

  /** Three people waiting for a day (REQ-027); dates are always ahead when it is filled. */
  async function seedWaitlist() {
    if (!env.DEMO_MODE) return;
    const { addDays, istanbulDate } = bookingTime;
    const today = istanbulDate(new Date());
    const [existing] = await db
      .select({ value: count() })
      .from(waitlistEntries)
      .where(sql`${waitlistEntries.date} >= ${today}`);
    if ((existing?.value ?? 0) > 0) return;
    const wanted = await db
      .select({ id: services.id, slug: services.slug })
      .from(services)
      .where(inArray(services.slug, ["kalici-oje", "jel-dolgu", "el-boyamasi-nail-art"]));
    const people = [
      { customerName: "Can T.", customerPhone: "+905320001201", dayPart: "evening" as const },
      { customerName: "Zeynep A.", customerPhone: "+905320001202", dayPart: "any" as const },
      { customerName: "Emre Ç.", customerPhone: "+905320001203", dayPart: "morning" as const },
    ];
    await db
      .insert(waitlistEntries)
      .values(
        wanted.map((service, index) => ({
          ...(people[index % people.length] as (typeof people)[number]),
          serviceId: service.id,
          date: addDays(today, 2 + index * 2),
          note: index === 0 ? "18.00 sonrası her saat olur." : null,
          createdAt: daysAgo(1 + index),
        })),
      )
      .onConflictDoNothing();
  }

  /**
   * The notice record each demo form submission would have left (REQ-019): one per request
   * and online appointment, with the legal text versions in force (K-32).
   */
  async function seedConsentRecords() {
    const [existing] = await db.select({ value: count() }).from(consentRecords);
    if ((existing?.value ?? 0) > 0) return;
    const { readFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const { parseLegalDocument } = await import("@/features/legal/domain/parse");
    const { legalDocuments } = await import("@/features/legal/documents");
    const version = async (file: string) =>
      parseLegalDocument(await readFile(path.join(process.cwd(), "content", "yasal", file), "utf8"))
        .meta.surum;
    const textVersion = `kvkk-${await version(legalDocuments.kvkk.file)}+form-${await version("form-metinleri.md")}`;
    const requestRows = await db.select({ id: leads.id, createdAt: leads.createdAt }).from(leads);
    const bookingRows = await db
      .select({ id: appointments.id, createdAt: appointments.createdAt })
      .from(appointments)
      .where(eq(appointments.source, "online"));
    const rows = [
      ...requestRows.map((row) => ({ ...row, source: "contactForm" })),
      ...bookingRows.map((row) => ({ ...row, source: "appointmentForm" })),
    ].map(({ id: subjectRef, createdAt, source }) => ({
      kind: "information_notice",
      granted: true,
      textVersion,
      source,
      subjectRef,
      createdAt,
    }));
    if (rows.length > 0) await db.insert(consentRecords).values(rows);
  }

  await seedSettings();
  await seedContentBlocks();
  await seedFaqRows();
  await refreshUntouchedFaqs();
  await seedGallery();
  await seedServiceRows();
  await seedTestimonialRows();
  await seedColorRows();
  await seedGuideRows();
  await seedBooking();
  await seedDemoAdmin();
  await seedLeads();
  await seedWaitlist();
  await seedConsentRecords();
  console.log("✓ Seed tamamlandı");
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
