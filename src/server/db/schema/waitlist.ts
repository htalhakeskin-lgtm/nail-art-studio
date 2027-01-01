import { sql } from "drizzle-orm";
import { check, date, index, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { DAY_PARTS, WAITLIST_STATUSES } from "@/config/waitlist";

import { id, instant, timestamps } from "../columns";
import { services } from "./services";

const list = (values: readonly string[]) => sql.raw(values.map((value) => `'${value}'`).join(", "));

/**
 * Who would come if a full day opens up (plan §9 `waitlist_entries`, REQ-027). One open entry
 * per phone, service and day (BR-BKL-001): the partial index settles two parallel requests.
 */
export const waitlistEntries = pgTable(
  "waitlist_entries",
  {
    id: id(),
    serviceId: uuid()
      .notNull()
      .references(() => services.id),
    date: date({ mode: "string" }).notNull(), // Istanbul calendar day
    dayPart: text({ enum: DAY_PARTS }).notNull().default("any"),
    customerName: text().notNull(),
    customerPhone: text().notNull(), // E.164
    note: text(),
    status: text({ enum: WAITLIST_STATUSES }).notNull().default("open"),
    notifiedAt: instant(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("ux_waitlist_entries_open")
      .on(table.customerPhone, table.serviceId, table.date)
      .where(sql`${table.status} = 'open'`),
    index("ix_waitlist_entries_status_date").on(table.status, table.date),
    index("ix_waitlist_entries_service").on(table.serviceId),
    check("ck_waitlist_entries_status", sql`${table.status} in (${list(WAITLIST_STATUSES)})`),
    check("ck_waitlist_entries_day_part", sql`${table.dayPart} in (${list(DAY_PARTS)})`),
  ],
);
