import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core";

import { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";

import { id, timestamps } from "../columns";

const list = (values: readonly string[]) => sql.raw(values.map((value) => `'${value}'`).join(", "));

/**
 * The studio's polish shelf (plan §9 `polish_colors`, REQ-024): shown on /renkler, offered in the
 * designer. A colour that runs out is hidden, not deleted: old designs still name it.
 */
export const polishColors = pgTable(
  "polish_colors",
  {
    id: id(),
    slug: text().notNull(),
    name: text().notNull(),
    hex: text().notNull(),
    family: text({ enum: COLOR_FAMILIES }).notNull(),
    finish: text({ enum: COLOR_FINISHES }).notNull(),
    isActive: boolean().notNull().default(true),
    sortOrder: integer().notNull().default(0),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("ux_polish_colors_slug").on(table.slug),
    index("ix_polish_colors_active_sort").on(table.isActive, table.sortOrder),
    // BR-RNK-001
    check("ck_polish_colors_hex", sql`${table.hex} ~ '^#[0-9a-f]{6}$'`),
    check("ck_polish_colors_slug", sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check("ck_polish_colors_family", sql`${table.family} in (${list(COLOR_FAMILIES)})`),
    check("ck_polish_colors_finish", sql`${table.finish} in (${list(COLOR_FINISHES)})`),
  ],
);
