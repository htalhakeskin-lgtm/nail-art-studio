import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { DESIGN_CODE } from "@/config/design";
import { GUIDE_CATEGORIES } from "@/config/guides";

import { id, instant, timestamps } from "../columns";
import { services } from "./services";

const list = (values: readonly string[]) => sql.raw(values.map((value) => `'${value}'`).join(", "));

/**
 * Care and choice guides (plan §9 `guides`, REQ-031). The cover is a drawing from the site's own
 * nail designer (a design code), so no photo is ever used in two roles.
 */
export const guides = pgTable(
  "guides",
  {
    id: id(),
    slug: text().notNull(),
    title: text().notNull(),
    excerpt: text().notNull(),
    body: text().notNull(), // Markdown
    category: text({ enum: GUIDE_CATEGORIES }).notNull(),
    coverDesign: text().notNull(),
    serviceId: uuid().references(() => services.id, { onDelete: "set null" }),
    isPublished: boolean().notNull().default(false),
    publishedAt: instant(),
    sortOrder: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("ux_guides_slug").on(table.slug),
    index("ix_guides_sort").on(table.sortOrder),
    index("ix_guides_service").on(table.serviceId),
    check("ck_guides_category", sql`${table.category} in (${list(GUIDE_CATEGORIES)})`),
    check("ck_guides_cover", sql`${table.coverDesign} ~ '${sql.raw(DESIGN_CODE.source)}'`),
    check("ck_guides_slug", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check("ck_guides_published", sql`not ${table.isPublished} or ${table.publishedAt} is not null`),
  ],
);
