
// src/features/quotations/QuotationItemsTable.jsx

import { Fragment, useState } from "react";
import { Trash2, PackageSearch, Sparkles } from "lucide-react";
import { formatINR } from "./quotationUtils";
import API from "../../api/axios";

function Metric({ label, value, accent }) {
  const accents = {
    default: "from-slate-50 to-white border-slate-200/60 shadow-slate-100/80",
    indigo:
      "from-indigo-50/90 to-white border-indigo-200/50 shadow-indigo-100/60",
    emerald:
      "from-emerald-50/90 to-white border-emerald-200/50 shadow-emerald-100/60",
  };

  const valueColors = {
    default: "text-slate-800",
    indigo: "text-indigo-700",
    emerald: "text-emerald-700",
  };

  return (
    <div
      className={`flex min-w-[112px] flex-col gap-0.5 rounded-2xl border bg-gradient-to-br px-3 py-2.5 shadow-sm backdrop-blur-sm ${
        accents[accent] || accents.default
      }`}
    >
      <div className="text-[9px] font-bold uppercase tracking-[0.24em] text-slate-400">
        {label}
      </div>
      <div
        className={`text-sm font-black tabular-nums ${
          valueColors[accent] || valueColors.default
        }`}
      >
        {typeof value === "string" ? value.replace(".00", "") : value}
      </div>
    </div>
  );
}

function CellLabel({ children }) {
  return (
    <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 md:hidden">
      {children}
    </div>
  );
}

function RowBadge({ children, tone = "slate" }) {
  const classes = {
    slate: "bg-slate-100 text-slate-500 ring-1 ring-slate-200/80",
    indigo: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70",
    emerald: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    rose: "bg-rose-50 text-rose-500 ring-1 ring-rose-200/70",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${
        classes[tone] || classes.slate
      }`}
    >
      {children}
    </span>
  );
}

const inputBase =
  "w-full rounded-xl border border-slate-200/70 bg-white text-[12px] text-slate-800 shadow-[0_1px_4px_rgba(15,23,42,0.05)] outline-none transition-all duration-200 placeholder:text-slate-300 hover:border-indigo-200 hover:shadow-[0_2px_10px_rgba(99,102,241,0.08)] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10";

const subInputEnabled =
  "border-slate-200/70 bg-white text-slate-700 shadow-[0_1px_4px_rgba(15,23,42,0.05)] outline-none hover:border-indigo-200 hover:shadow-[0_2px_10px_rgba(99,102,241,0.08)] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10";

const disabledInput =
  "cursor-not-allowed border-transparent bg-transparent text-slate-300 shadow-none";

export default function QuotationItemsTable({
  totals,
  itemsList,
  updateItem,
  addItem,
  removeItem,
  formItems,
  toggleSubItem,
  updateSubItem,
  autoSave,
  onSkuSearch,
  resetItems,
}) {
  const rowCount = totals?.rows?.length || 0;
  const filledCount =
    totals?.rows?.filter(
      (row) => row.itemId || row.description || row.qty || row.price,
    )?.length || 0;

  const [skuQuery, setSkuQuery] = useState("");
  const [skuResults, setSkuResults] = useState([]);
  const [showSkuDropdown, setShowSkuDropdown] = useState(false);

  const formatAmount = (value) => {
    const amount = Number(value || 0);
    return formatINR(Math.round(amount)).replace(".00", "");
  };

  return (
    <div className="overflow-visible rounded-[28px] border border-slate-200/70 bg-gradient-to-b from-white via-slate-50/20 to-white shadow-[0_24px_70px_rgba(15,23,42,0.08),0_6px_18px_rgba(15,23,42,0.04)]">
      {/* HEADER */}
      <div className="relative overflow-hidden border-b border-slate-100/80 px-3 py-3 sm:px-5 sm:py-4 lg:px-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_80%_-10%,rgba(199,210,254,0.35),transparent_70%),radial-gradient(ellipse_50%_50%_at_5%_110%,rgba(224,231,255,0.25),transparent)]" />
        <div className="relative flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-100 ring-1 ring-indigo-200/60">
                <Sparkles className="h-3 w-3 text-indigo-500" />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-[0.26em] text-indigo-400">
                Line Items
              </span>
            </div>

            <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              Item Breakdown
            </h2>

            <p className="mt-0.5 max-w-2xl text-[12px] leading-5 text-slate-400">
              Select products from master data and fine-tune quantity, pricing,
              and discount per row.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Metric label="Rows" value={`${rowCount} total`} accent="default" />
            <Metric
              label="Filled"
              value={`${filledCount} active`}
              accent="indigo"
            />
            <Metric
              label="Subtotal"
              value={formatAmount(totals?.subtotal || 0)}
              accent="emerald"
            />
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="relative z-[400] flex flex-col gap-2.5 overflow-visible border-b border-slate-100/80 bg-gradient-to-r from-slate-50/70 via-white to-slate-50/40 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 lg:px-6">
        <div className="flex items-center gap-2">
          <RowBadge tone="indigo">{totals?.rows?.length || 0} rows</RowBadge>
          <RowBadge tone="emerald">
            {formItems?.filter((item) => item.selectedSubItems?.length > 0)
              ?.length || 0}{" "}
            grouped
          </RowBadge>
        </div>

        <div className="relative z-[500] flex flex-1 justify-center overflow-visible">
          <div className="relative z-[600] flex w-full max-w-[760px] items-center gap-2.5 overflow-visible rounded-3xl border border-slate-200/70 bg-white/95 p-1 shadow-[0_10px_35px_rgba(15,23,42,0.08)] backdrop-blur-xl">
            <div className="relative flex-1">
              <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 to-white px-3 py-2 shadow-inner">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 ring-1 ring-indigo-100">
                  <PackageSearch className="h-4 w-4 text-indigo-600" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[9px] font-black uppercase tracking-[0.24em] text-slate-400">
                    Global Item Search
                  </span>

                  <input
                    type="text"
                    value={skuQuery}
                    placeholder="Search SKU, item name, make, category..."
                    onChange={async (e) => {
                      const value = e.target.value;
                      setSkuQuery(value);

                      if (!value.trim()) {
                        setSkuResults([]);
                        setShowSkuDropdown(false);
                        return;
                      }

                      try {
                        const res = await API.get("/items/search", {
                          params: { q: value },
                        });

                        const normalized = (res.data || []).filter(
                          (item) => !item.parentId,
                        );

                        setSkuResults(normalized);
                        setShowSkuDropdown(true);
                      } catch (err) {
                        console.error("❌ SKU search failed:", err);
                      }
                    }}
                    className="mt-0.5 w-full border-0 bg-transparent p-0 text-[13px] font-semibold text-slate-700 outline-none placeholder:text-slate-400 focus:ring-0"
                  />
                </div>
              </div>

              {showSkuDropdown && skuResults.length > 0 && (
                <div
                  className="absolute left-0 top-[calc(100%+12px)] z-[9999] w-full min-w-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_25px_60px_rgba(15,23,42,0.18)] backdrop-blur-xl"
                  style={{ maxHeight: "70vh" }}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-3 py-2.5">
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                        Search Results
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        Select item to auto-fill quotation row
                      </div>
                    </div>

                    <div className="rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-bold text-indigo-600 ring-1 ring-indigo-100">
                      {skuResults.length} items
                    </div>
                  </div>

                  <div
                    className="overflow-y-auto overflow-x-hidden p-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent"
                    style={{ maxHeight: "calc(70vh - 72px)" }}
                  >
                    {skuResults.map((item) => {
                      const children = item.children || [];
                      const hasParentPrice =
                        Number(item.basePrice || item.price || 0) > 0;
                      const hasBillableChildren = children.some(
                        (child) =>
                          Number(child.basePrice || child.price || 0) > 0,
                      );

                      const pricingMode = hasBillableChildren
                        ? hasParentPrice
                          ? "parent_with_children"
                          : "children_only"
                        : "spec_rows";

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            const selectableChildren =
                              pricingMode === "children_only";

                            const newRow = {
                              itemId: item.id,
                              sku: item.sku || "",
                              category: item.category || "",
                              description: item.description || "",
                              make: item.make || "",
                              mfgPartNo: item.mfgPartNo || "",
                              uom: item.uom || "",
                              remarks: "",
                              qty: 1,

                              // parent price only if available
                              price: hasParentPrice
                                ? Number(item.basePrice || item.price || 0)
                                : 0,

                              discount: Number(item.discount || 0),
                              pricingMode,
                              subItems: children,

                              // auto-select only for children-only pricing
                              selectedSubItems: selectableChildren
                                ? children.map((child) => ({
                                    id: child.id,
                                    itemId: child.id,
                                    name: child.name,
                                    sku: child.sku || "",
                                    category: child.category || "",
                                    make: child.make || "",
                                    mfgPartNo: child.mfgPartNo || "",
                                    uom: child.uom || "",
                                    qty: Number(
                                      child.baseQty || child.qty || 1,
                                    ),
                                    price: Number(
                                      child.basePrice || child.price || 0,
                                    ),
                                    discount: Number(child.discount || 0),
                                    description: child.description || "",
                                    remarks: "",
                                  }))
                                : [],
                            };

                            const emptyRowIndex = formItems.findIndex(
                              (r) =>
                                !r.itemId &&
                                !r.description &&
                                (!r.qty || Number(r.qty) === 1) &&
                                (!r.price || Number(r.price) === 0),
                            );

                            if (emptyRowIndex !== -1) {
                              Object.entries(newRow).forEach(([key, value]) => {
                                updateItem(emptyRowIndex, key, value);
                              });
                            } else {
                              addItem(newRow);
                            }

                            setSkuQuery("");
                            setSkuResults([]);
                            setShowSkuDropdown(false);
                          }}
                          className="group flex w-full items-start gap-2.5 rounded-2xl border border-transparent px-3 py-2.5 text-left transition-all duration-200 hover:border-indigo-100 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-slate-50"
                        >
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[12px] font-black tracking-wide text-indigo-700">
                                {item.sku || "NO-SKU"}
                              </span>

                              {children.length > 0 && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-600 ring-1 ring-emerald-100">
                                  Grouped
                                </span>
                              )}

                              {pricingMode === "children_only" && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-600 ring-1 ring-amber-100">
                                  Child Pricing
                                </span>
                              )}

                              {pricingMode === "spec_rows" && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-600 ring-1 ring-slate-200">
                                  Fixed Rows
                                </span>
                              )}
                            </div>

                            <div className="mt-1 line-clamp-2 text-[12px] leading-5 text-slate-700 group-hover:text-slate-900">
                              {item.name}
                            </div>

                            {(item.make || item.mfgPartNo) && (
                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                {item.make && (
                                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-500">
                                    {item.make}
                                  </span>
                                )}

                                {item.mfgPartNo && (
                                  <span className="rounded-full bg-slate-100 px-2 py-1 font-mono text-[10px] text-slate-500">
                                    {item.mfgPartNo}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <div className="max-w-[160px] truncate rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                              {item.category || "Item"}
                            </div>

                            <div className="text-[11px] font-black text-emerald-600">
                              {hasParentPrice
                                ? formatAmount(
                                    Math.round(Number(item.basePrice || 0)),
                                  )
                                : `${children.length} items`}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={resetItems}
              className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4.5 text-[11px] font-black uppercase tracking-[0.14em] text-rose-600 shadow-sm transition-all duration-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 hover:shadow-[0_8px_20px_rgba(244,63,94,0.15)]"
            >
              <Trash2 className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-12" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="relative z-[1] rounded-b-[28px] border-t border-slate-100/70 bg-white">
        <div
          className="
            overflow-x-auto
            overflow-y-auto
            max-h-[460px]
            lg:max-h-[590px]
            scrollbar-thin
            scrollbar-thumb-slate-300
            scrollbar-track-slate-100
            hover:scrollbar-thumb-slate-400
          "
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#94a3b8 #e2e8f0",
          }}
        >
          <table
            className="w-full table-fixed border-separate border-spacing-0 text-sm"
            style={{
              borderCollapse: "separate",
              borderSpacing: "0",
              minWidth: "1380px",
            }}
          >
            <colgroup>
              <col style={{ width: "130px" }} />
              <col style={{ width: "130px" }} />
              <col style={{ width: "470px" }} />
              <col style={{ width: "90px" }} />
              <col style={{ width: "110px" }} />
              <col style={{ width: "100px" }} />
              <col style={{ width: "130px" }} />
              <col style={{ width: "200px" }} />
              <col style={{ width: "60px" }} />
            </colgroup>

            <thead className="sticky top-0 z-[20] bg-slate-50/95 backdrop-blur-xl">
              <tr>
                {[
                  { label: "Category" },
                  { label: "SKU" },
                  { label: "Description" },
                  { label: "Quantity", cls: "text-right" },
                  { label: "Price", cls: "text-right" },
                  { label: "Discount", cls: "text-right" },
                  { label: "Line Total", cls: "text-right" },
                  { label: "Remarks" },
                  { label: "Delete", cls: "text-center" },
                ].map(({ label, cls = "" }) => (
                  <th
                    key={label}
                    className={`border-b border-r border-slate-200/70 bg-slate-50/95 px-2 py-1.5 text-left text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 backdrop-blur-md whitespace-nowrap last:border-r-0 ${cls}`}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="[&_tr:last-child_td]:border-b-0">
              {totals.rows.map((row, index) => {
                const selectedItem = itemsList.find(
                  (i) => String(i.id) === String(row.itemId),
                );

                const hasDiscount = Number(row.discount || 0) > 0;

                const pricingMode =
                  formItems[index]?.pricingMode ||
                  ((formItems[index]?.subItems || []).some(
                    (sub) => Number(sub.basePrice || sub.price || 0) > 0,
                  )
                    ? Number(row.price || 0) > 0
                      ? "parent_with_children"
                      : "children_only"
                    : "spec_rows");

                const isSelectableGroup =
                  pricingMode === "parent_with_children" ||
                  pricingMode === "children_only";

                return (
                  <FragmentWrapper key={`row-${index}`}>
                    {/* MAIN ROW */}
                    <tr
                      className={`group border-b border-slate-100/70 transition-all duration-200 ${
                        hasDiscount
                          ? "bg-gradient-to-r from-amber-50/50 via-amber-50/20 to-transparent hover:from-amber-50/80 hover:via-amber-50/35"
                          : "bg-white hover:bg-gradient-to-r hover:from-indigo-50/20 hover:via-slate-50/30 hover:to-transparent"
                      }`}
                    >
                      {/* CATEGORY */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Category</CellLabel>
                        <div className="flex min-h-[26px] items-center text-[12px] font-medium text-slate-600">
                          {selectedItem?.category || (
                            <span className="text-slate-300">—</span>
                          )}
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>SKU</CellLabel>
                        <div className="flex min-h-[26px] items-center gap-2">
                          <div className="h-5 w-[2px] rounded-full bg-gradient-to-b from-indigo-200 to-slate-100" />
                          <span className="whitespace-nowrap font-mono text-[12px] font-semibold text-slate-500">
                            {selectedItem?.sku || (
                              <span className="font-sans font-normal text-slate-300">
                                —
                              </span>
                            )}
                          </span>
                        </div>
                      </td>

                      {/* DESCRIPTION */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Description</CellLabel>
                        <textarea
                          value={row.description ?? ""}
                          rows={2}
                          onChange={(e) =>
                            updateItem(index, "description", e.target.value)
                          }
                          onBlur={() => autoSave(formItems)}
                          className={`${inputBase} min-h-[68px] resize-y px-3 py-2 leading-5`}
                          placeholder="Add description…"
                        />
                      </td>

                      {/* QTY */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Quantity</CellLabel>
                        <input
                          type="number"
                          min="1"
                          value={
                            Number.isFinite(Number(row.qty)) ? row.qty : ""
                          }
                          onChange={(e) =>
                            updateItem(index, "qty", e.target.value)
                          }
                          onBlur={() => autoSave(formItems)}
                          className={`${inputBase} h-9 px-2 text-right tabular-nums`}
                        />
                      </td>

                      {/* PRICE */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Price</CellLabel>
                        <input
                          type="number"
                          min="0"
                          value={
                            Number.isFinite(Number(row.price)) ? row.price : ""
                          }
                          readOnly
                          tabIndex={-1}
                          className="h-9 w-full cursor-not-allowed rounded-xl border border-slate-200/70 bg-slate-100/80 px-2 text-right text-[12px] font-medium tabular-nums text-slate-500 shadow-inner outline-none"
                        />
                      </td>

                      {/* DISCOUNT */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Discount</CellLabel>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={
                              Number.isFinite(Number(row.discount))
                                ? row.discount
                                : ""
                            }
                            onChange={(e) =>
                              updateItem(index, "discount", e.target.value)
                            }
                            onBlur={() => autoSave(formItems)}
                            className={`${inputBase} h-9 py-2 pl-2 pr-6 text-right tabular-nums`}
                          />
                          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                            %
                          </span>
                        </div>
                      </td>

                      {/* LINE TOTAL */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Line Total</CellLabel>
                        <div className="flex h-9 items-center justify-end rounded-xl bg-gradient-to-br from-emerald-50 via-emerald-50/80 to-teal-50/40 px-3 text-[12px] font-bold tabular-nums text-emerald-700 ring-1 ring-emerald-200/70 shadow-[0_2px_8px_rgba(16,185,129,0.1),inset_0_1px_0_rgba(255,255,255,0.8)]">
                          {formatAmount(
                            Math.round(
                              Number(row.qty || 1) *
                                Number(row.price || 0) *
                                (1 - Number(row.discount || 0) / 100),
                            ),
                          )}
                        </div>
                      </td>

                      {/* REMARKS */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                        <CellLabel>Remarks</CellLabel>
                        <textarea
                          rows={2}
                          value={row.remarks ?? ""}
                          onChange={(e) =>
                            updateItem(index, "remarks", e.target.value)
                          }
                          onBlur={() => autoSave(formItems)}
                          className={`${inputBase} min-h-[50px] resize-y px-2 py-1.5 text-[12px] leading-5`}
                          placeholder="Add notes…"
                        />
                        {Number(row.discount || 0) > 0 &&
                          !row.remarks?.trim() && (
                            <span className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-rose-500">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                              Required
                            </span>
                          )}
                      </td>

                      {/* DELETE */}
                      <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5 text-center last:border-r-0">
                        <button
                          onClick={() => removeItem(index)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 bg-gradient-to-br from-rose-50 to-rose-100/50 text-rose-400 shadow-sm transition-all duration-200 hover:border-rose-200 hover:from-rose-100 hover:to-rose-200/60 hover:text-rose-600 hover:shadow-[0_4px_12px_rgba(239,68,68,0.15)] active:scale-95"
                          aria-label="Remove row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>

                    {/* SUB-ITEM ROWS */}
                    {formItems[index]?.subItems?.length > 0 &&
                      formItems[index].subItems.map((sub) => {
                        const selected = isSelectableGroup
                          ? formItems[index].selectedSubItems.find(
                              (s) => s.id === (sub.id || sub.itemId),
                            )
                          : null;

                        const checked = isSelectableGroup ? !!selected : true;

                        const qty = selected?.qty || 1;
                        const price =
                          selected?.price ?? sub.basePrice ?? sub.price ?? 0;
                        const discount = selected?.discount || 0;
                        const lineTotal = qty * price * (1 - discount / 100);

                        return (
                          <tr
                            key={sub.id}
                            className={`border-b border-slate-100/60 transition-all duration-200 ${
                              checked
                                ? "bg-gradient-to-r from-indigo-50/60 via-indigo-50/25 to-transparent hover:from-indigo-100/50 hover:via-indigo-50/35"
                                : "bg-slate-50/30 hover:bg-slate-50/60"
                            }`}
                          >
                            {/* CATEGORY + CHECKBOX / STATIC */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              <div className="flex items-start gap-2">
                                {isSelectableGroup ? (
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleSubItem(index, sub)}
                                    className="mt-1 h-4 w-4 cursor-pointer rounded border-slate-300 text-indigo-600 accent-indigo-600 focus:ring-indigo-500 focus:ring-offset-0"
                                  />
                                ) : null}

                                <div className="min-w-0 pt-0.5">
                                  <div
                                    className={`text-[11px] font-semibold uppercase tracking-wide ${
                                      checked || !isSelectableGroup
                                        ? "text-slate-600"
                                        : "text-slate-300"
                                    }`}
                                  >
                                    {sub.category || "—"}
                                  </div>
                                  <div
                                    className={`mt-0.5 text-[10px] ${
                                      checked || !isSelectableGroup
                                        ? "text-indigo-400"
                                        : "text-slate-300"
                                    }`}
                                  >
                                    {sub.uom || "Sub item"}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* SKU */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              <div className="flex min-h-[26px] items-center gap-2">
                                <div
                                  className={`h-5 w-[2px] rounded-full ${
                                    checked || !isSelectableGroup
                                      ? "bg-indigo-200"
                                      : "bg-slate-150"
                                  }`}
                                />
                                <span
                                  className={`whitespace-nowrap font-mono text-[11px] ${
                                    checked || !isSelectableGroup
                                      ? "text-slate-400"
                                      : "text-slate-300"
                                  }`}
                                >
                                  {sub.sku || "—"}
                                </span>
                              </div>
                            </td>

                            {/* DESCRIPTION */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              {isSelectableGroup ? (
                                <textarea
                                  rows={2}
                                  value={
                                    formItems[index].selectedSubItems.find(
                                      (s) => s.id === (sub.id || sub.itemId),
                                    )?.description ??
                                    sub.description ??
                                    ""
                                  }
                                  disabled={!checked}
                                  onChange={(e) =>
                                    updateSubItem(
                                      index,
                                      sub.id,
                                      "description",
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() => autoSave(formItems)}
                                  className={`min-h-[68px] w-full resize-y rounded-xl border px-2 py-1.5 text-[12px] leading-5 outline-none transition-all duration-200 ${
                                    checked ? subInputEnabled : disabledInput
                                  }`}
                                  placeholder="Description…"
                                />
                              ) : (
                                <div className="min-h-[68px] whitespace-pre-wrap rounded-xl border border-transparent px-2 py-1.5 text-[12px] leading-5 text-slate-800">
                                  {sub.description || "—"}
                                </div>
                              )}
                            </td>

                            {/* QTY */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              {isSelectableGroup ? (
                                <input
                                  type="number"
                                  min="1"
                                  value={
                                    checked
                                      ? qty === 0
                                        ? ""
                                        : qty
                                      : sub.baseQty || 1
                                  }
                                  disabled={!checked}
                                  onChange={(e) =>
                                    updateSubItem(
                                      index,
                                      sub.id,
                                      "qty",
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() => autoSave(formItems)}
                                  className={`h-9 w-full rounded-xl border px-2 text-right text-[12px] tabular-nums outline-none transition-all duration-200 ${
                                    checked ? subInputEnabled : disabledInput
                                  }`}
                                />
                              ) : (
                                <div className="flex h-9 items-center justify-center rounded-xl px-2 text-[12px] font-medium text-slate-300">
                                  —
                                </div>
                              )}
                            </td>

                            {/* PRICE */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              {isSelectableGroup ? (
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    checked
                                      ? price === 0
                                        ? ""
                                        : price
                                      : sub.basePrice || 0
                                  }
                                  readOnly
                                  tabIndex={-1}
                                  className={`h-9 w-full rounded-xl border px-2 text-right text-[12px] font-medium tabular-nums outline-none ${
                                    checked
                                      ? "cursor-not-allowed border-slate-200/70 bg-slate-100/80 text-slate-500 shadow-inner"
                                      : disabledInput
                                  }`}
                                />
                              ) : (
                                <div className="flex h-9 items-center justify-center rounded-xl px-2 text-[12px] font-medium text-slate-300">
                                  —
                                </div>
                              )}
                            </td>

                            {/* DISCOUNT */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              {isSelectableGroup ? (
                                <div className="relative">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={
                                      checked
                                        ? Number.isFinite(discount)
                                          ? discount
                                          : ""
                                        : 0
                                    }
                                    disabled={!checked}
                                    onChange={(e) =>
                                      updateSubItem(
                                        index,
                                        sub.id,
                                        "discount",
                                        e.target.value,
                                      )
                                    }
                                    onBlur={() => autoSave(formItems)}
                                    className={`h-9 w-full rounded-xl border py-2 pl-2 pr-6 text-right text-[12px] tabular-nums outline-none transition-all duration-200 ${
                                      checked ? subInputEnabled : disabledInput
                                    }`}
                                  />
                                  {checked && (
                                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                                      %
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="flex h-9 items-center justify-center rounded-xl px-2 text-[12px] font-medium text-slate-300">
                                  —
                                </div>
                              )}
                            </td>

                            {/* LINE TOTAL */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              {isSelectableGroup ? (
                                <div
                                  className={`flex h-9 items-center justify-end rounded-xl px-3 text-[12px] font-bold tabular-nums transition-all duration-200 ${
                                    checked
                                      ? "bg-gradient-to-br from-emerald-50 to-teal-50/50 text-emerald-700 ring-1 ring-emerald-200/60 shadow-[0_2px_6px_rgba(16,185,129,0.08)]"
                                      : "bg-transparent text-slate-200"
                                  }`}
                                >
                                  {checked
                                    ? formatAmount(lineTotal)
                                    : formatAmount(0)}
                                </div>
                              ) : (
                                <div className="flex h-9 items-center justify-center rounded-xl px-3 text-[12px] font-bold tabular-nums text-slate-300">
                                  —
                                </div>
                              )}
                            </td>

                            {/* REMARKS */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5">
                              {isSelectableGroup ? (
                                <textarea
                                  rows={2}
                                  value={
                                    formItems[index].selectedSubItems.find(
                                      (s) => s.id === (sub.id || sub.itemId),
                                    )?.remarks ?? ""
                                  }
                                  disabled={!checked}
                                  onChange={(e) =>
                                    updateSubItem(
                                      index,
                                      sub.id,
                                      "remarks",
                                      e.target.value,
                                    )
                                  }
                                  onBlur={() => autoSave(formItems)}
                                  className={`min-h-[50px] w-full resize-y rounded-xl border px-2 py-1.5 text-[12px] outline-none transition-all duration-200 ${
                                    checked ? subInputEnabled : disabledInput
                                  }`}
                                  placeholder="Notes…"
                                />
                              ) : (
                                <div className="flex min-h-[50px] items-center rounded-xl px-2.5 text-[12px] text-slate-300">
                                  —
                                </div>
                              )}
                            </td>

                            {/* DELETE */}
                            <td className="align-top whitespace-normal break-words border-b border-r border-slate-100/70 px-2 py-1.5 text-center last:border-r-0">
                              {isSelectableGroup && checked ? (
                                <button
                                  onClick={() => toggleSubItem(index, sub)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 bg-gradient-to-br from-rose-50 to-rose-100/50 text-rose-400 shadow-sm transition-all duration-150 hover:border-rose-200 hover:from-rose-100 hover:to-rose-200/60 hover:text-rose-600 hover:shadow-[0_4px_12px_rgba(239,68,68,0.15)] active:scale-95"
                                  aria-label="Remove sub item"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              ) : (
                                <span className="text-[10px] text-slate-200">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                    {/* GROUP TOTAL ROW */}
                    {isSelectableGroup &&
                      formItems[index]?.selectedSubItems?.length > 0 && (
                        <tr className="border-b border-indigo-100/50 bg-gradient-to-r from-indigo-50/80 via-indigo-50/40 to-slate-50/20">
                          <td colSpan={9} className="px-3 py-2.5.5">
                            <div className="flex items-center justify-center gap-4">
                              <div className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.32em] text-indigo-500">
                                GROUP TOTAL
                              </div>

                              <div className="flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100/90 via-indigo-100/70 to-violet-100/50 px-4 py-2 text-sm font-bold tabular-nums text-indigo-800 ring-1 ring-indigo-200/70 shadow-[0_4px_12px_rgba(99,102,241,0.14),inset_0_1px_0_rgba(255,255,255,0.6)]">
                                {formatAmount(
                                  (() => {
                                    const parentTotal =
                                      Number(row.qty || 1) *
                                      Number(row.price || 0) *
                                      (1 - Number(row.discount || 0) / 100);

                                    const subTotal = formItems[
                                      index
                                    ].selectedSubItems.reduce((sum, sub) => {
                                      const qty = Number(
                                        sub.qty || sub.baseQty || 1,
                                      );

                                      const price = Number(
                                        sub.price || sub.basePrice || 0,
                                      );

                                      const discount = Number(
                                        sub.discount || 0,
                                      );

                                      return (
                                        sum + qty * price * (1 - discount / 100)
                                      );
                                    }, 0);

                                    return parentTotal + subTotal;
                                  })(),
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                  </FragmentWrapper>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FOOTER */}
      <div className="border-t border-slate-100/80 bg-gradient-to-r from-slate-50/70 via-white/50 to-slate-50/30 px-3 py-2.5 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between gap-2.5 text-[11px] text-slate-400">
          <span>All values update automatically as you edit the rows.</span>
          <span className="hidden sm:inline">
            Only selected sub-items are editable.
          </span>
        </div>
      </div>
    </div>
  );
}

function FragmentWrapper({ children }) {
  return <>{children}</>;
}
