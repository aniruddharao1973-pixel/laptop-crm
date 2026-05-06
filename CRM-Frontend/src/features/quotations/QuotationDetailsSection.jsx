
// src/features/quotations/QuotationDetailsSection.jsx

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  BriefcaseBusiness,
  Users,
  Search,
  ChevronsUpDown,
} from "lucide-react";

function Field({ label, hint, children, icon: Icon, className = "" }) {
  return (
    <div className={`space-y-0.5 ${className}`}>
      <div className="flex min-h-[18px] items-center justify-between gap-2">
        <label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          {Icon ? <Icon className="h-3.5 w-3.5 text-slate-400" /> : null}
          {label}
        </label>
        {hint ? (
          <span className="text-[10px] text-slate-400">{hint}</span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function InputShell({ children, active = false }) {
  return (
    <div
      className={[
        "rounded-xl border bg-white shadow-sm transition",
        active
          ? "border-indigo-300 ring-2 ring-indigo-500/10"
          : "border-slate-200 hover:border-slate-300",
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export default function QuotationDetailsSection({
  form,
  updateField,
  accounts,
  deals,
  contacts,
  onLogIdSearch,
  onClearLogLookup,
}) {
  const [contactSearch, setContactSearch] = useState("");
  const [logIdSearch, setLogIdSearch] = useState("");

  useEffect(() => {
    setContactSearch("");
  }, [form.accountId]);

  const selectedAccount = useMemo(
    () => accounts.find((a) => String(a.id) === String(form.accountId)),
    [accounts, form.accountId],
  );

  const selectedDeal = useMemo(
    () => deals.find((d) => String(d.id) === String(form.dealId)),
    [deals, form.dealId],
  );

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    if (!q) return contacts;

    return contacts.filter((c) => {
      const fullName = `${c.firstName || ""} ${c.lastName || ""}`
        .trim()
        .toLowerCase();
      const email = (c.email || "").toLowerCase();
      return fullName.includes(q) || email.includes(q);
    });
  }, [contacts, contactSearch]);

  const selectedContactsCount = form.contactIds?.length || 0;
  const lockSelection = Boolean(selectedDeal?.dealLogId);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-indigo-50/20 px-3 py-1.5" />

      <div className="space-y-2 p-2">
        <Field
          label="Log ID Search"
          hint="Auto fetch account, deal & contacts"
          icon={Search}
        >
          <InputShell active={Boolean(logIdSearch)}>
            <div className="flex flex-col gap-1 p-1 sm:flex-row">
              <input
                type="text"
                value={logIdSearch}
                onChange={(e) => setLogIdSearch(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onLogIdSearch?.(logIdSearch);
                }}
                placeholder="Enter Deal Log ID"
                className="h-8 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10"
              />

              <button
                type="button"
                onClick={() => onLogIdSearch?.(logIdSearch)}
                className="inline-flex h-8 items-center justify-center rounded-md bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:w-auto w-full"
              >
                Search
              </button>
            </div>

            {selectedDeal?.dealLogId && (
              <div className="flex items-center justify-between px-2 pb-2">
                <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] text-indigo-700">
                  Active Log ID: {selectedDeal.dealLogId}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setLogIdSearch("");
                    onClearLogLookup?.();
                  }}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Clear
                </button>
              </div>
            )}
          </InputShell>
        </Field>

        <div className="grid grid-cols-1 gap-2 lg:grid-cols-[1fr_1fr_0.95fr] items-start">
          {/* ACCOUNT */}
          <Field
            label="Account"
            hint={form.accountId ? "Loaded" : "Search Log ID"}
            icon={Building2}
          >
            <InputShell active={Boolean(form.accountId)}>
              <div
                className={`flex h-12 items-center gap-3 rounded-xl px-3 ${
                  form.accountId
                    ? "bg-slate-50 text-slate-700"
                    : "bg-amber-50/70 text-amber-700"
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/90 shadow-sm">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {form.accountId
                      ? selectedAccount?.accountName ||
                        form.accountName ||
                        "No account selected"
                      : "Search Log ID to auto load account"}
                  </div>
                </div>
              </div>
            </InputShell>
          </Field>

          {/* DEAL */}
          <Field
            label="Project"
            hint={
              form.accountId
                ? `${deals.length} available`
                : "Select account first"
            }
            icon={BriefcaseBusiness}
          >
            <InputShell active={Boolean(form.dealId)}>
              {lockSelection ? (
                <div className="flex h-12 items-center gap-3 rounded-xl bg-slate-50 px-3 text-slate-900">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/90 shadow-sm">
                    <BriefcaseBusiness className="h-4 w-4 text-indigo-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {selectedDeal?.dealName || "—"}
                    </div>
                  </div>

                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-700">
                    Fixed
                  </span>
                </div>
              ) : (
                <div className="relative">
                  <select
                    value={form.dealId}
                    onChange={(e) => updateField("dealId", e.target.value)}
                    disabled={!form.accountId}
                    className="h-12 w-full appearance-none rounded-xl bg-transparent px-3 pr-9 text-sm text-slate-900 outline-none disabled:cursor-not-allowed disabled:text-slate-500"
                  >
                    <option value="">
                      {form.accountId ? "Select Deal" : "Select account first"}
                    </option>
                    {deals.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.dealName}
                      </option>
                    ))}
                  </select>
                  <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              )}
            </InputShell>
          </Field>

          {/* CONTACTS */}
          <Field
            label="Contacts"
            hint={
              form.accountId
                ? `${selectedContactsCount} selected`
                : "Select account first"
            }
            icon={Users}
          >
            <InputShell active={selectedContactsCount > 0}>
              <div className="p-2">
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    placeholder="Search contacts"
                    disabled={!form.accountId}
                    className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-100"
                  />
                </div>

                <div className="max-h-[64px] overflow-y-auto space-y-0.5">
                  {!form.accountId ? (
                    <div className="text-sm text-slate-400">
                      Select account first
                    </div>
                  ) : filteredContacts.length ? (
                    filteredContacts.map((c) => {
                      const id = c.id;
                      const checked = (form.contactIds || []).some(
                        (contactId) => String(contactId) === String(id),
                      );

                      const displayName =
                        `${c.firstName || ""} ${c.lastName || ""}`.trim() ||
                        c.email ||
                        "Unnamed";

                      return (
                        <label
                          key={id}
                          className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 transition ${
                            checked
                              ? "bg-indigo-50 text-indigo-700"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const exists = (form.contactIds || []).some(
                                (contactId) => String(contactId) === String(id),
                              );

                              updateField(
                                "contactIds",
                                exists
                                  ? form.contactIds.filter(
                                      (x) => String(x) !== String(id),
                                    )
                                  : [...(form.contactIds || []), id],
                              );
                            }}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                          />

                          <span className="truncate text-sm font-medium">
                            {displayName}
                          </span>
                        </label>
                      );
                    })
                  ) : (
                    <div className="text-sm text-slate-400">
                      No contacts found
                    </div>
                  )}
                </div>
              </div>
            </InputShell>
          </Field>
        </div>
      </div>
    </div>
  );
}
