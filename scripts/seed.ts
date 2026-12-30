/**
 * Demo data (04-veri §11, 17-icerik-ve-demo-verisi). Deterministic and idempotent:
 * running it twice gives the same result. Dates are relative to "today" so the demo
 * always looks alive. Run with: pnpm db:seed   (tsx --conditions=react-server)
 */
import { loadEnvConfig } from "@next/env";

// Load .env.local before any module that validates the environment is imported.
loadEnvConfig(process.cwd());

async function main() {
  const { env } = await import("@/lib/env");
  const { db } = await import("@/server/db/client");
  const {
    accounts,
    appointments,
    consentRecords,
    contentBlocks,
    faqs,
    galleryItems,
    leads,
    services,
    siteSettings,
    staff,
    polishColors,
    testimonials,
    timeOff,
    users,
  } = await import("@/server/db/schema");
  const booking = await import("@/features/booking/domain/availability");
  const bookingTime = await import("@/features/booking/domain/time");
  const { generateAppointmentCode } = await import("@/features/booking/domain/code");
  const { contentBlockDefaults } = await import("@/content/content-blocks");
  const { seedFaqs } = await import("@/content/faqs");
  const { seedGalleryItems } = await import("@/content/gallery");
  const { seedServices } = await import("@/content/services");
  const { seedTestimonials } = await import("@/content/testimonials");
  const { seedColors } = await import("@/content/colors");
  const { demoImages } = await import("@/content/demo-images");
  const { and, count, eq, sql } = await import("drizzle-orm");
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

  /** The expert, a few closures and appointments around today (04-veri §11: relative dates). */
  async function seedBooking() {
    const [existing] = await db.select({ value: count() }).from(staff);
    if ((existing?.value ?? 0) > 0) return;
    const { addDays, addMinutes, istanbulDate, istanbulDateTime } = bookingTime;
    const [expert] = await db
      .insert(staff)
      .values({ name: "Bahadır Karasu", slug: "bahadir-karasu", title: "Nail artist" })
      .returning({ id: staff.id });
    if (!expert) return;

    const today = istanbulDate(new Date());
    const closures = [
      {
        startsAt: istanbulDateTime(addDays(today, 8), "14:00"),
        endsAt: istanbulDateTime(addDays(today, 8), "17:00"),
        kind: "block" as const,
        note: "Eğitim: yeni jel tekniği",
      },
      {
        startsAt: istanbulDateTime(addDays(today, 12), "00:00"),
        endsAt: istanbulDateTime(addDays(today, 13), "00:00"),
        kind: "leave" as const,
        note: "Kişisel izin",
      },
    ];
    await db
      .insert(timeOff)
      .values(closures.map((closure) => ({ ...closure, staffId: expert.id })));

    const bookable = (await db.select().from(services)).filter(
      (service) => service.isActive && service.isBookable,
    );
    const works = await db.select({ id: galleryItems.id }).from(galleryItems).limit(6);
    if (bookable.length === 0) return;
    const customers = [
      "Ayşe K.",
      "Elif D.",
      "Zeynep A.",
      "Selin Ö.",
      "Deniz T.",
      "Ece Y.",
      "Merve B.",
      "İpek S.",
      "Buse Ç.",
      "Gizem U.",
    ];
    const bytes = (size: number) =>
      Uint8Array.from({ length: size }, () => Math.floor(rand() * 256));
    const rules = { ...siteDefaults.booking, minLeadHours: 0, horizonDays: 60 };
    const busy: { start: Date; end: Date }[] = [];
    const rows: (typeof appointments.$inferInsert)[] = [];
    const usedCodes = new Set<string>();

    for (let offset = -21; offset <= 14; offset += 1) {
      const date = addDays(today, offset);
      const context = {
        weekly: siteDefaults.openingHours
          .weekly as unknown as import("@/features/booking/domain/availability").WeeklyHours,
        rules,
        now: istanbulDateTime(addDays(today, -30), "00:00"),
        busy,
        closures: closures.map(({ startsAt, endsAt }) => ({ start: startsAt, end: endsAt })),
      };
      const perDay = 1 + Math.floor(rand() * 3);
      for (let index = 0; index < perDay; index += 1) {
        const service = pick(bookable);
        const slots = booking.slotsForDay(context, date, service.durationMinutes);
        if (slots.length === 0) continue;
        const startsAt = pick(slots);
        const endsAt = addMinutes(startsAt, service.durationMinutes);
        const blockedUntil = addMinutes(endsAt, rules.bufferMinutes);
        const past = offset < 0;
        const roll = rand();
        const status = past
          ? roll < 0.7
            ? "completed"
            : roll < 0.8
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
        const createdAt = addMinutes(startsAt, -60 * 24 * (2 + Math.floor(rand() * 10)));
        rows.push({
          code,
          staffId: expert.id,
          serviceId: service.id,
          startsAt,
          endsAt,
          blockedUntil,
          status,
          customerName: pick(customers),
          customerPhone: `+90532000${String(2000 + rows.length).slice(-4)}`,
          customerEmail: rand() < 0.4 ? `randevu${String(rows.length + 1)}@example.com` : null,
          note: rand() < 0.25 ? "Kısa badem form, pastel tonlar düşünüyorum." : null,
          preferredChannel: "whatsapp",
          referenceGalleryItemId: works.length > 0 && rand() < 0.3 ? pick(works).id : null,
          source: rand() < 0.75 ? "online" : "admin",
          confirmedAt:
            status === "pending" || status === "cancelled" ? null : addMinutes(createdAt, 90),
          cancelledAt: status === "cancelled" ? addMinutes(startsAt, -60 * 30) : null,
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
    await db.insert(leads).values(rows).onConflictDoNothing();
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
  await seedBooking();
  await seedDemoAdmin();
  await seedLeads();
  await seedConsentRecords();
  console.log("✓ Seed tamamlandı");
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
