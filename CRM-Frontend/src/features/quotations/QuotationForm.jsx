
// src/features/quotations/QuotationForm.jsx

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { useDispatch, useSelector } from "react-redux";

import { fetchAccountsDropdown } from "../accounts/accountSlice";
import { fetchContactsDropdown } from "../contacts/contactSlice";
import { fetchDealsByAccount } from "../deals/dealSlice";
import { fetchItems } from "../items/itemSlice";
import { formatINR } from "./quotationUtils";
import API from "../../api/axios";

import {
  ChevronLeft,
  Download,
  FileText,
  CalendarDays,
  Percent,
  Package,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Layers,
  Building2,
  Users,
  ClipboardList,
  BadgeCheck,
  Calculator,
} from "lucide-react";

import QuotationPdfDocument from "./pdf/QuotationPdfDocument";
import {
  createQuotation,
  fetchQuotationById,
  updateQuotation,
} from "./quotationSlice";

import toast from "react-hot-toast";
import { calcQuotationTotals, createQuotationNumber } from "./quotationUtils";

import QuotationDetailsSection from "./QuotationDetailsSection";
import QuotationItemsTable from "./QuotationItemsTable";
// import QuotationSummaryCard from "./QuotationSummaryCard";

/* ================= CONSTANTS ================= */
const GST_RATE = 18;
const CGST_RATE = 9;
const SGST_RATE = 9;

/* ================= HELPER ================= */
function newLineItem() {
  return {
    itemId: "",
    sku: "",
    category: "",
    description: "",
    make: "",
    mfgPartNo: "",
    uom: "",
    remarks: "",
    qty: 1,
    price: 0,
    discount: 0,
    subItems: [],
    selectedSubItems: [],
  };
}

function StatCard({ label, value, icon: Icon, tone = "slate" }) {
  const toneClasses = {
    slate:
      "border-slate-200 bg-white/95 text-slate-900 shadow-[0_10px_25px_rgba(15,23,42,0.05)]",
    indigo:
      "border-indigo-100 bg-gradient-to-br from-indigo-50 to-white text-indigo-700 shadow-[0_10px_25px_rgba(79,70,229,0.10)]",
    emerald:
      "border-emerald-100 bg-gradient-to-br from-emerald-50 to-white text-emerald-700 shadow-[0_10px_25px_rgba(16,185,129,0.10)]",
    amber:
      "border-amber-100 bg-gradient-to-br from-amber-50 to-white text-amber-700 shadow-[0_10px_25px_rgba(245,158,11,0.10)]",
  };

  return (
    <div
      className={`rounded-3xl border px-4 py-4 transition hover:-translate-y-0.5 ${toneClasses[tone] || toneClasses.slate}`}
    >
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
        {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
        {label}
      </div>
      <div className="mt-2 truncate text-lg font-bold tracking-tight">
        {value}
      </div>
    </div>
  );
}

function EmptyHint({ title, description, icon: Icon }) {
  return (
    <div className="flex items-start gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-4">
      <div className="mt-0.5 rounded-xl bg-white p-2.5 shadow-sm">
        {Icon ? <Icon className="h-4 w-4 text-slate-500" /> : null}
      </div>
      <div>
        <div className="text-sm font-semibold text-slate-800">{title}</div>
        <div className="mt-1 text-sm leading-6 text-slate-500">
          {description}
        </div>
      </div>
    </div>
  );
}

function StatusChip({ active, children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${
        active
          ? "bg-indigo-600 text-white shadow-[0_10px_20px_rgba(79,70,229,0.20)]"
          : "border border-slate-200 bg-white text-slate-600"
      }`}
    >
      {children}
    </span>
  );
}

/* ========================================================= */

export default function QuotationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { dropdown: accounts } = useSelector((state) => state.accounts);
  const { dropdown: contacts } = useSelector((state) => state.contacts);
  const { list: itemsList } = useSelector((state) => state.items);
  const deals = useSelector((state) => state.deals.deals || []);
  const quotation = useSelector((state) => state.quotation?.selected);

  const isEdit = Boolean(id);

  const [isSaving, setIsSaving] = useState(false);

  const [logContacts, setLogContacts] = useState([]);

  const formatAmount = (value) => {
    const amount = Number(value || 0);

    return formatINR(Math.round(amount)).replace(".00", "");
  };

  const [form, setForm] = useState({
    quotationNumber: createQuotationNumber(),
    logId: "",
    accountId: "",
    accountName: "",
    dealId: "",
    contactIds: [],
    date: new Date().toISOString().slice(0, 10),
    validUntil: "",
    notes: "",
    // terms: "Quotation valid for 15 days from the issue date.",
    headerDiscount: 0,
    items: [newLineItem()],
  });

  /* ================= FETCH ================= */

  useEffect(() => {
    dispatch(fetchItems());
    dispatch(fetchAccountsDropdown());
  }, [dispatch]);

  useEffect(() => {
    if (form.accountId) {
      dispatch(fetchDealsByAccount(form.accountId));
      dispatch(fetchContactsDropdown({ accountId: form.accountId }));
    } else {
      setForm((prev) => ({ ...prev, contactIds: [], dealId: "" }));
    }
  }, [form.accountId, dispatch]);

  useEffect(() => {
    if (id) {
      dispatch(fetchQuotationById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (quotation && id) {
      setForm({
        quotationNumber: quotation.quotationNo,

        // ADD THIS
        logId: quotation.logId || quotation.dealLogId || quotation.logID || "",
        accountId: quotation.accountId,
        accountName: quotation.accountName,
        dealId: quotation.dealId || "",
        contactIds: quotation.contactIds || [],
        date: quotation.issueDate?.slice(0, 10),
        validUntil: quotation.validUntil?.slice(0, 10) || "",
        notes: quotation.notes || "",
        terms: quotation.terms || "",
        headerDiscount: quotation.headerDiscount || 0,

        items: quotation.items.map((item) => ({
          itemId: item.itemId,
          sku: item.sku,
          category: item.category || "",
          description: item.description || "",
          make: item.make,
          mfgPartNo: item.mfgPartNo,
          uom: item.uom,
          remarks: item.remarks,

          qty: item.quantity,

          // ✅ FIX: DO NOT derive from subItems
          price: Number(item.price || 0),

          discount: item.discount,

          subItems: itemsList.find((p) => p.id === item.itemId)?.children || [],

          selectedSubItems: (item.subItems || []).map((sub) => ({
            id: sub.itemId || sub.id,
            name: sub.name,
            sku: sub.sku || "",
            category: sub.category || "",
            description: sub.description || "",
            remarks: sub.remarks || "",

            qty: Number(sub.quantity || 1),
            price: Number(sub.price || 0),
            discount: Number(sub.discount || 0),

            lineTotal:
              Number(sub.quantity || 1) *
              Number(sub.price || 0) *
              (1 - Number(sub.discount || 0) / 100),
          })),
        })),
      });

      dispatch(fetchDealsByAccount(quotation.accountId));
      dispatch(fetchContactsDropdown({ accountId: quotation.accountId }));
    }
  }, [quotation, id, itemsList, dispatch]);

  const handleCreateQuotation = async () => {
    try {
      if (!form.accountId) return toast.error("Select account");
      if (!form.dealId) return toast.error("Select deal");

      const validItems = form.items.filter((i) => i.itemId);

      if (!validItems.length) {
        return toast.error("Add at least one valid item");
      }

      const payload = {
        quotationNumber: form.quotationNumber,
        accountId: form.accountId,
        dealId: form.dealId,
        contactIds: form.contactIds,
        issueDate: form.date,
        validUntil: form.validUntil || null,
        notes: form.notes,
        terms: form.terms,

        items: validItems.map((item) => ({
          itemId: item.itemId,
          description: item.description || "",
          sku: item.sku || "",
          category: item.category || "",
          make: item.make || "",
          mfgPartNo: item.mfgPartNo || "",
          uom: item.uom || "",
          quantity: Number(item.qty || 1),
          price: Number(item.price || 0),
          discount: Number(item.discount || 0),
          remarks: item.remarks,

          subItems: (item.selectedSubItems || []).map((sub) => ({
            itemId: sub.id,
            name: sub.name,
            description: sub.description || "",
            remarks: sub.remarks || "",
            quantity: Number(sub.qty || 1),
            price: Number(sub.price || 0),
            discount: Number(sub.discount || 0),
          })),
        })),
      };

      const res = await dispatch(createQuotation(payload)).unwrap();

      toast.success("Quotation created");

      // 👉 redirect to edit mode (IMPORTANT)
      navigate("/quotations");
    } catch (err) {
      console.error(err);
      toast.error("Create failed");
    }
  };

  /* ================= TOTALS ================= */

  const totals = useMemo(() => calcQuotationTotals(form), [form]);

  const selectedAccountName = useMemo(() => {
    return (
      accounts.find((a) => a.id === form.accountId)?.accountName ||
      form.accountName ||
      ""
    );
  }, [accounts, form.accountId, form.accountName]);

  const contactSummary = useMemo(() => {
    if (!form.contactIds?.length) return "No contacts selected";
    if (form.contactIds.length === 1) return "1 contact selected";
    return `${form.contactIds.length} contacts selected`;
  }, [form.contactIds]);

  const lineCount = useMemo(() => {
    return (
      form.items?.filter((i) => i.itemId || i.description || i.price).length ||
      0
    );
  }, [form.items]);

  /* ================= HANDLERS ================= */

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateItem = (index, key, value) => {
    setForm((prev) => {
      const items = prev.items.map((item, i) => {
        if (i !== index) return item;

        const next = { ...item, [key]: value };

        if (key === "subItems") {
          next.subItems = value;
        }

        if (key === "itemId") {
          const product = itemsList.find((p) => p.id === value);

          if (product) {
            next.sku = product.sku || "";
            next.category = product.category || "";
            next.description = product.description || "";
            next.make = product.make || "";
            next.mfgPartNo = product.mfgPartNo || "";
            next.uom = product.uom || "";
            next.remarks =
              item.remarks !== undefined && item.remarks !== ""
                ? item.remarks
                : product.defaultRemarks || "";
            next.subItems = product.children || [];
            next.selectedSubItems = [];

            // IMPORTANT: keep parent/main item price always
            next.price = Number(product.basePrice || 0);
          } else {
            next.sku = "";
            next.category = "";
            next.description = "";
            next.make = "";
            next.mfgPartNo = "";
            next.uom = "";
            next.remarks = "";
            next.price = 0;
            next.subItems = [];
            next.selectedSubItems = [];
          }
        }

        if (["qty", "price", "discount"].includes(key)) {
          next[key] = value === "" ? "" : Number(value);
        }

        return next;
      });

      return { ...prev, items };
    });
  };

  const toggleSubItem = (rowIndex, subItem) => {
    setForm((prev) => {
      const items = prev.items.map((item, i) => {
        if (i !== rowIndex) return item;

        const exists = item.selectedSubItems.find(
          (s) => s.id === (subItem.id || subItem.itemId),
        );

        const subId = subItem.id || subItem.itemId;

        let updatedSubs;

        if (exists) {
          updatedSubs = item.selectedSubItems.filter((s) => s.id !== subId);
        } else {
          updatedSubs = [
            ...item.selectedSubItems,
            {
              ...subItem,
              id: subId,
              sku: subItem.sku || "",
              category: subItem.category || "",
              qty: 1,
              price: subItem.basePrice || 0,
              discount: 0,
            },
          ];
        }
        return {
          ...item,
          selectedSubItems: updatedSubs,
        };
      });

      return { ...prev, items };
    });
  };

  const updateSubItem = (rowIndex, subId, key, value) => {
    setForm((prev) => {
      const items = prev.items.map((item, i) => {
        if (i !== rowIndex) return item;

        const updatedSubs = item.selectedSubItems.map((sub) =>
          sub.id === subId
            ? {
                ...sub,

                // ✅ FIX: handle text vs number
                [key]: ["remarks", "description", "name"].includes(key)
                  ? value
                  : value === ""
                    ? ""
                    : Number(value),
              }
            : sub,
        );

        const total = updatedSubs.reduce(
          (sum, s) =>
            sum + (s.qty || 1) * (s.price || 0) * (1 - (s.discount || 0) / 100),
          0,
        );

        return {
          ...item,
          selectedSubItems: updatedSubs,
          price: total,
        };
      });

      return { ...prev, items };
    });
  };

  const addItem = (prefilledItem = null) => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        prefilledItem
          ? {
              ...newLineItem(),
              ...prefilledItem,
            }
          : newLineItem(),
      ],
    }));
  };
  // 🔥 HANDLE SKU SEARCH (AUTO ADD ROW)
  const handleSkuSearch = async (sku) => {
    try {
      const res = await API.get(`/items/by-sku/${encodeURIComponent(sku)}`);
      const data = res.data;

      if (!data?.parent) {
        toast.error("SKU not found");
        return;
      }

      const parent = data.parent;
      const children = data.children || [];

      setForm((prev) => {
        const newItem = {
          itemId: parent.id,
          sku: parent.sku,
          category: parent.category || "",
          description: parent.description || "",
          make: parent.make || "",
          mfgPartNo: parent.mfgPartNo || "",
          uom: parent.uom || "",
          remarks: parent.defaultRemarks || "",
          qty: 1,
          price: Number(parent.basePrice || 0),
          discount: 0,
          subItems: children,
          selectedSubItems: [],
        };

        return {
          ...prev,
          items: [...prev.items, newItem],
        };
      });
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch SKU");
    }
  };

  const handleLogIdSearch = async (logId) => {
    try {
      if (!logId?.trim()) {
        toast.error("Enter Log ID");
        return;
      }

      const res = await API.get(
        `/deals/by-log-id/${encodeURIComponent(logId)}`,
      );

      const data = res.data;

      if (!data?.deal) {
        toast.error("Log ID not found");
        return;
      }

      const deal = data.deal;
      const account = data.account;
      const linkedContacts = data.contacts || [];

      // ONLY FETCH DEALS
      await dispatch(fetchDealsByAccount(account.id));

      // IMPORTANT
      setLogContacts(linkedContacts);

      setForm((prev) => ({
        ...prev,

        accountId: account.id,
        accountName: account.accountName,

        dealId: deal.id,

        contactIds: linkedContacts.map((c) => c.id),
      }));

      toast.success("Log ID loaded");
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch Log ID");
    }
  };

  const handleClearLogLookup = () => {
    setLogContacts([]);

    setForm((prev) => ({
      ...prev,
      accountId: "",
      accountName: "",
      dealId: "",
      contactIds: [],
    }));
  };

  const removeItem = (index) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const autoSave = async (updatedItems = form.items) => {
    if (!id) return;

    try {
      await dispatch(
        updateQuotation({
          id,
          data: {
            accountId: form.accountId,
            dealId: form.dealId,
            issueDate: form.date,
            validUntil: form.validUntil || null,
            notes: form.notes,
            terms: form.terms,
            items: form.items.map((item) => ({
              itemId: item.itemId,
              // ✅ ADD THESE (THIS IS YOUR BUG FIX)
              description: item.description || "",
              sku: item.sku || "",
              category: item.category || "",
              make: item.make || "",
              mfgPartNo: item.mfgPartNo || "",
              uom: item.uom || "",
              quantity: Number(item.qty || 1),
              price: Number(item.price || 0),
              discount: Number(item.discount || 0),
              remarks: item.remarks,
              subItems: (item.selectedSubItems || []).map((sub) => ({
                itemId: sub.id,
                name: sub.name,
                description: sub.description || "",
                remarks: sub.remarks || "",
                quantity: Number(sub.qty || 1),
                price: Number(sub.price || 0),
                discount: Number(sub.discount || 0),
              })),
            })),
          },
        }),
      ).unwrap();

      toast.success("Synced");
    } catch (err) {
      toast.error("Sync failed");
    }
  };

  // const saveQuotation = async () => {
  //   try {
  //     if (!form.accountId) return alert("Select account");
  //     if (!form.dealId) return alert("Select deal");
  //     if (!form.items.length) return alert("Add items");

  //     const invalidItem = form.items.find((i) => !i.itemId);
  //     if (invalidItem) return alert("Please select an item for every row");

  //     setIsSaving(true);

  //     const payload = {
  //       quotationNumber: form.quotationNumber,
  //       accountId: form.accountId,
  //       dealId: form.dealId,
  //       contactIds: form.contactIds,
  //       issueDate: form.date,
  //       validUntil: form.validUntil || null,
  //       notes: form.notes,
  //       terms: form.terms,
  //       items: form.items.map((item) => ({
  //         itemId: item.itemId,
  //         // 🔥 ADD THESE
  //         sku: item.sku,
  //         description: item.description,
  //         category: item.category,
  //         make: item.make,
  //         mfgPartNo: item.mfgPartNo,
  //         uom: item.uom,
  //         remarks: item.remarks,
  //         quantity: Number(item.qty || 1),
  //         price: Number(item.price || 0),
  //         discount: Number(item.discount || 0),
  //         subItems: (item.selectedSubItems || []).map((sub) => ({
  //           itemId: sub.id,
  //           name: sub.name,
  //           description: sub.description || "",
  //           quantity: Number(sub.qty || 1),
  //           price: Number(sub.price || 0),
  //           discount: Number(sub.discount || 0),
  //         })),
  //       })),
  //     };

  //     let res;

  //     if (isEdit) {
  //       // 🔥 EDIT FLOW → UPDATE
  //       res = await dispatch(
  //         updateQuotation({
  //           id,
  //           data: payload,
  //         }),
  //       ).unwrap();
  //     } else {
  //       // 🔥 CREATE FLOW
  //       res = await dispatch(createQuotation(payload)).unwrap();

  //       setForm((prev) => ({
  //         ...prev,
  //         quotationNumber: res.quotationNo,
  //       }));
  //     }

  //     navigate("/quotations");
  //   } catch (err) {
  //     console.error(err);
  //     alert("Failed to save");
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  /* ================= UI ================= */

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.10),_transparent_25%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.10),_transparent_22%),linear-gradient(to_bottom,_#f8fafc,_#f8fafc,_#eef2ff_120%)] px-3 py-3 sm:px-4 sm:py-4">
      <div className="mx-auto w-full max-w-[1700px] space-y-2">
        {/* HERO / TOP BAR */}
        <div className="overflow-hidden rounded-[28px] border border-white/70 bg-white/85 shadow-[0_12px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl">
          <div className="relative px-3 py-2 sm:px-4 lg:px-5">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(99,102,241,0.06),transparent_35%,rgba(16,185,129,0.05)_72%,transparent)]" />

            <div className="relative flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
              {/* LEFT */}
              <div className="flex min-w-0 items-center gap-2">
                {/* BACK */}
                <button
                  onClick={() => navigate(-1)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 hover:text-slate-900"
                  aria-label="Back"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>

                {/* TITLE ROW */}
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  {/* ICON */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <FileText className="h-4.5 w-4.5" />
                  </div>

                  {/* TITLE */}
                  <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {isEdit ? "Edit Quotation" : "Create Quotation"}
                  </h1>

                  {/* BUILDER */}
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                    <Sparkles className="h-3 w-3" />
                    Builder
                  </span>

                  {/* MODE */}
                  <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-700">
                    {isEdit ? "Edit" : "Create"}
                  </span>

                  {/* QUOTATION NUMBER */}
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                    <Package className="h-3.5 w-3.5" />
                    {form.quotationNumber || "—"}
                  </span>
                </div>
              </div>

              {/* RIGHT */}
              <div className="flex flex-col gap-2 sm:flex-row">
                {!isEdit ? (
                  <button
                    onClick={handleCreateQuotation}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(79,70,229,0.25)] transition hover:opacity-95"
                  >
                    <FileText className="h-4 w-4" />
                    Create Quotation
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 border border-emerald-100">
                    <ShieldCheck className="h-4 w-4" />
                    Auto-saved
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 gap-4">
          {/* LEFT CONTENT */}
          <div className="space-y-2">
            <QuotationDetailsSection
              form={form}
              updateField={updateField}
              accounts={accounts}
              deals={deals}
              contacts={logContacts.length ? logContacts : contacts}
              onLogIdSearch={handleLogIdSearch}
              onClearLogLookup={handleClearLogLookup}
            />

            <QuotationItemsTable
              totals={totals}
              itemsList={itemsList}
              updateItem={updateItem}
              addItem={addItem}
              removeItem={removeItem}
              formItems={form.items}
              toggleSubItem={toggleSubItem}
              updateSubItem={updateSubItem}
              autoSave={autoSave}
              onSkuSearch={handleSkuSearch}
              resetItems={() =>
                setForm((prev) => ({
                  ...prev,
                  items: [newLineItem()],
                }))
              }
            />

            <div className="mt-2 flex justify-end">
              <div className="w-full max-w-[320px]">
                <div className="overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 shadow-[0_10px_30px_rgba(79,70,229,0.18)]">
                  <div className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-indigo-200">
                        Grand Total
                      </p>

                      <p className="mt-1 text-[11px] text-indigo-100/80">
                        Inclusive of all taxes
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-3xl font-black tracking-tight text-white tabular-nums">
                        {formatAmount(totals?.grandTotal || 0)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckRow({ label, value, active }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-3 py-2">
      <span className="text-sm text-slate-600">{label}</span>
      <span
        className={`text-sm font-semibold ${
          active ? "text-emerald-700" : "text-amber-600"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/80 bg-white/90 p-3 shadow-sm">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-sm font-bold text-slate-900">
        {typeof value === "number"
          ? value.toLocaleString("en-IN", {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 2,
            })
          : value}
      </div>
    </div>
  );
}
