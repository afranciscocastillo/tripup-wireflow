"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StatusBar } from "../StatusBar";
import { DetailHeader } from "../DetailHeader";
import { SectionHeading } from "../SectionHeading";
import { FlatCard } from "../FlatCard";
import { AddExpenseSheet } from "../AddExpenseSheet";
import {
  addExpense,
  formatCurrency,
  getExpensesForItineraryItem,
  getItineraryItemById,
  getPayerLabel,
  getTotalExpenses,
  pickEmojiForTitle,
} from "@/lib/trip";
import { useProtoRouter } from "@/lib/protoRouter";

/** Read-only detail view for an existing itinerary event, opened by tapping its card in the
 * Itinerary tab. Pulled from Figma via MCP: node 7037:51914 shows the minimal case (just a title,
 * date/time, and an empty Expenses list) and node 7037:53261 shows the maximal case (adds real
 * expense rows with a running total, and a Location card with a map). Both are really the same
 * screen at different states of the same data — sections that have no data just don't render, rather
 * than needing two separate builds. The pencil in the header opens Edit activity for this same item.
 * "Add an expense" opens the same real `AddExpenseSheet` as Edit activity's own Expenses card. */
export function EventDetailScreen() {
  const { editingItemId, navigate } = useProtoRouter();
  const item = editingItemId ? getItineraryItemById(editingItemId) : undefined;
  const [showExpenseSheet, setShowExpenseSheet] = useState(false);
  // getExpensesForItineraryItem reads the live EXPENSES array directly (not React state), so this
  // tick just forces a re-render after adding one — same pattern as Edit activity and PollCard.
  const [, forceRerender] = useState(0);

  if (!item) {
    return (
      <div className="relative flex flex-col items-start w-full h-full bg-surface">
        <StatusBar />
        <DetailHeader />
      </div>
    );
  }

  const expenses = getExpensesForItineraryItem(item.id);
  const total = getTotalExpenses(expenses);

  return (
    <div className="relative flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <DetailHeader onEditClick={() => navigate("/lisboa/edit-activity", "forward")} />

      <div className="flex items-center justify-center w-full">
        <div
          className="flex items-center justify-center shrink-0"
          style={{ width: 64, height: 64, background: "var(--primary-tint)", borderRadius: 5.44 }}
        >
          <span style={{ fontSize: 32.48, lineHeight: "46.4px" }}>{item.emoji}</span>
        </div>
      </div>

      <div className="flex flex-col items-center px-4 py-2 w-full">
        <p
          className="text-content-high text-center whitespace-nowrap"
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 500,
            fontSize: 18,
            lineHeight: "28px",
            letterSpacing: "-0.36px",
          }}
        >
          {item.title}
        </p>
        <div className="flex gap-1 items-center">
          <p
            className="text-content-medium"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
          >
            {item.group}
          </p>
          {item.time && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/prototype/icons/dot.svg" alt="" style={{ width: 2.5, height: 2.5 }} />
              <p
                className="text-content-medium"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
              >
                {item.time}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-6 p-4 w-[360px]">
        <div className="flex flex-col items-start gap-3 w-full">
          <div className="flex items-center justify-between w-full">
            <SectionHeading label="Expenses" />
            {total > 0 && (
              <p
                className="text-content-high whitespace-nowrap shrink-0"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                {formatCurrency(total)}
              </p>
            )}
          </div>
          <FlatCard>
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center gap-2 py-3.5 w-full border-b"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex-1 min-w-0 flex flex-col items-start">
                  <p
                    className="text-content-high w-full"
                    style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                  >
                    {expense.title}
                  </p>
                  <p
                    className="text-content-medium w-full"
                    style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
                  >
                    {getPayerLabel(expense.paidBy)}
                  </p>
                </div>
                <p
                  className="text-content-medium whitespace-nowrap shrink-0"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            ))}
            <div className="flex items-center py-3.5 w-full">
              <button
                type="button"
                onClick={() => setShowExpenseSheet(true)}
                className="text-primary"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
              >
                Add an expense
              </button>
            </div>
          </FlatCard>
        </div>

        {(item.attachments?.length || item.note) && (
          <FlatCard>
            {item.attachments?.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center gap-2 py-3.5 w-full border-b"
                style={{ borderColor: "var(--border)" }}
              >
                <div
                  className="shrink-0 rounded-[3.4px] overflow-hidden bg-surface flex items-center justify-center"
                  style={{ width: 24, height: 24 }}
                >
                  {file.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={file.previewUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/prototype/icons/image.svg" alt="" className="w-4 h-4" />
                  )}
                </div>
                <span
                  className="flex-1 min-w-0 truncate text-content-high"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  {file.name}
                </span>
              </div>
            ))}
            {item.note && (
              <div className="flex flex-col items-start py-3.5 w-full">
                <p
                  className="text-content-high w-full"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  Notes
                </p>
                <p
                  className="text-content-medium w-full"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
                >
                  {item.note}
                </p>
              </div>
            )}
          </FlatCard>
        )}

        {item.location && (
          <FlatCard>
            <div className="flex gap-2 items-start py-3.5 w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/prototype/icons/map-pin.svg" alt="" className="shrink-0" style={{ width: 24, height: 24 }} />
              <div className="flex-1 min-w-0 flex flex-col items-start">
                <p
                  className="text-content-high w-full"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  {item.location}
                </p>
              </div>
            </div>
            {/* No real map image or maps service wired up — a genuine map can't be faked here without
                inventing content, so this stays a labeled placeholder per the project's own convention. */}
            <div
              className="flex items-center justify-center w-full shrink-0"
              style={{
                height: 128,
                marginBottom: 14,
                borderRadius: 8,
                border: "2px dashed rgba(97,115,212,0.4)",
                background: "rgba(97,115,212,0.08)",
              }}
            >
              <span className="text-content-medium" style={{ fontFamily: "var(--font-body)", fontSize: 12 }}>
                [map] 296x128
              </span>
            </div>
          </FlatCard>
        )}
      </div>

      <AnimatePresence>
        {showExpenseSheet && (
          <AddExpenseSheet
            key="add-expense"
            onSave={(expense) => {
              addExpense({
                ...expense,
                itineraryItemId: item.id,
                group: item.group,
                emoji: pickEmojiForTitle(expense.title),
              });
              forceRerender((n) => n + 1);
            }}
            onClose={() => setShowExpenseSheet(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
