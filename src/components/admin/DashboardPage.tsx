"use client";

import { useState } from "react";
import Link from "next/link";
import type { TAnalyticsRange, TUpdateCategory } from "@/types/PagesTypes";
import { getDashboardData } from "@/services/dashboard.service";
import { Pending } from "./useAction";
import { useResource } from "./useResource";
import LoadState from "./LoadState";
import Inquiries from "./InquieryPage";

const CATEGORY_BADGE_STYLES: Record<TUpdateCategory, string> = {
  blog: "bg-blue-50 text-blue-700 ring-blue-600/20",
  website: "bg-purple-50 text-purple-700 ring-purple-600/20",
  inquiry: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

export default function DashboardPage() {
  const [range, setRange] = useState<TAnalyticsRange>("7d");

  const {data, error, reload, loading} = useResource(getDashboardData);
  if (!data) return <LoadState error={error} reload={reload}/>;
  const traffic = data.activity[range];
  const chartPoints = traffic.points;
  const maxChartValue = Math.max(1, ...chartPoints.map(p => Math.max(p.views, p.visitors)));

  return (
    <main className="min-h-screen w-full bg-[#f4f4f4] px-4 py-6 sm:px-6 md:p-8">
      <div className="mx-auto w-full max-w-7xl space-y-6 md:space-y-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-xs text-gray-500 sm:text-sm">
              <span>Workspace</span>
              <span>/</span>
              <span className="font-medium text-gray-800">Overview</span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-gray-600">
              Welcome to your portfolio management dashboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/pages/website"
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              Edit Website
            </Link>
            <Link
              href="/admin/pages/blog"
              className="rounded-lg bg-[#262626] px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
            >
              + New Article
            </Link>
          </div>
        </div>

        {/* KPI Metric Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.metrics.map((metric) => (
            <div
              key={metric.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition hover:border-gray-300"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-500 sm:text-sm">
                  {metric.label}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    metric.isPositive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {metric.change}
                </span>
              </div>

              <p className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
                {metric.value}
              </p>

              <p className="mt-1.5 text-xs text-gray-400">{metric.helperText}</p>
            </div>
          ))}
        </section>

        {/* Analytics & Recent Updates Grid */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Traffic & Engagement Analytics (2 Columns on Desktop) */}
          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-gray-900 sm:text-lg">
                  Portfolio traffic
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  {traffic.views} page views · {traffic.visitors} unique browsers
                </p>
              </div>

              {/* Range Switcher */}
              <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                {(["7d", "30d", "6m"] as TAnalyticsRange[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRange(item)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium uppercase transition ${
                      range === item
                        ? "bg-white text-gray-900 shadow-2xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Bar Chart Body */}
            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-5 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#262626]" />
                  <span>Page views</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-xs bg-gray-300" />
                  <span>Unique browsers</span>
                </div>
              </div>

              <div className="flex h-60 items-end justify-between gap-1 pt-6 sm:gap-6">
                {chartPoints.map((point) => {
                  const viewsHeight = Math.round(
                    (point.views / maxChartValue) * 100
                  );
                  const visitorsHeight = Math.round(
                    (point.visitors / maxChartValue) * 100
                  );

                  return (
                    <div
                      key={point.label}
                      className="group flex min-w-0 h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <div className="relative flex h-full w-full max-w-[48px] items-end justify-center gap-1 sm:gap-1.5">
                        {/* Tooltip on hover */}
                        <div className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 rounded-md bg-gray-900 px-2 py-1 text-[10px] font-medium whitespace-nowrap text-white opacity-0 shadow-sm transition group-hover:opacity-100">
                          {point.views} views · {point.visitors} browsers
                        </div>

                        {/* Views Bar */}
                        <div
                          style={{ height: `${viewsHeight}%` }}
                          className="w-full rounded-t-md bg-[#262626] transition-all duration-300 group-hover:bg-black"
                        />

                        {/* Visitors Bar */}
                        <div
                          style={{ height: `${visitorsHeight}%` }}
                          className="w-full rounded-t-md bg-gray-300 transition-all duration-300 group-hover:bg-gray-400"
                        />
                      </div>

                      <span className="text-center text-[10px] sm:text-xs font-medium text-gray-500">
                        {point.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart Footer Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-gray-50/70 px-5 py-3 text-xs text-gray-500 sm:px-6">
              <span>{range === "30d" ? "5-day intervals" : range === "6m" ? "Monthly totals" : "Daily totals"} · UTC</span>
              <span className="font-medium text-gray-700">
                {traffic.views} views
              </span>
            </div>
          </div>

          {/* Recent Updates Activity Feed */}
          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
            <div className="border-b border-gray-200 px-5 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-gray-900 sm:text-lg">
                Recent Updates
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Latest changes and messages.
              </p>
            </div>

            <div className="divide-y divide-gray-100 px-5 py-2 sm:px-6">
              {!data.recent.length && <p className="py-6 text-sm text-gray-500">No activity yet.</p>}
              {data.recent.map((item) => (
                <div key={item.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${
                        CATEGORY_BADGE_STYLES[item.category]
                      }`}
                    >
                      {item.category}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(item.timestamp).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-gray-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3 text-center sm:px-6">
              <button disabled={loading} onClick={reload} className="text-xs font-medium">{loading ? <Pending>Refreshing...</Pending> : "Refresh dashboard"}</button>
            </div>
          </div>
        </section>
        {error && <LoadState error={error} reload={reload}/>}
        <section className="grid gap-6 sm:grid-cols-2">
          {(["projects","articles"] as const).map(key => (
            <div key={key} className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold">{key==="projects"?"Project link clicks":"Blog views"} · {range}</h2>
              {!traffic[key].length && <p className="mt-4 text-sm text-gray-500">No visits in this period.</p>}
              {traffic[key].map(item => <p key={item._id} className="mt-3 flex justify-between gap-3 text-sm">
                <span className="truncate">{item._id}</span><strong>{item.total}</strong>
              </p>)}
            </div>
          ))}
        </section>
        <Inquiries onChange={reload}/>
      </div>
    </main>
  );
}