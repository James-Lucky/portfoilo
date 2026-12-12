"use client";

import { useState } from "react";
import { getInquiries, setStatus, removeInquiry, replyToInquiry } from "@/services/inquiry.service";
import { Pending, useAction } from "./useAction";
import { useResource } from "./useResource";
import LoadState from "./LoadState";

export default function Inquiries({onChange}: {onChange: () => void}) {
  const {data, error, reload, loading} = useResource(getInquiries);
  const [filter, setFilter] = useState("all");
  const {pending,busy,run} = useAction();
  function update(key:string, loading:string, action: () => Promise<unknown>, success:string) {
    return run(key,loading,async () => {
      await action();
      reload();
      onChange();
      return success;
    });
  }
  const items = data?.filter(i => filter === "all" || filter === i.status);
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 text-sm shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Inquiries</h2>
        <div className="flex items-center gap-3">
          <button disabled={loading || busy} onClick={() => { reload(); onChange(); }} className="text-xs text-gray-600">{loading ? <Pending>Refreshing...</Pending> : "Refresh"}</button>
          <select aria-label="Filter inquiries" className="rounded-lg border border-gray-200 p-2" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All messages</option><option value="new">New</option>
          <option value="replied">Replied</option><option value="archived">Archived</option>
          </select>
        </div>
      </div>
      {(!items || error) && <LoadState error={error} reload={reload}/>}
      {items?.length === 0 && <p className="py-6 text-center text-gray-500">No messages here yet.</p>}
      {items?.map(i => (
        <details key={i._id} className="border-t border-gray-100 py-4 wrap-anywhere">
          <summary className="cursor-pointer font-medium">
            <span className="float-right text-xs capitalize text-gray-500">{i.status}</span>
            {i.subject} · {i.name}
          </summary>
          <p className="mt-3 text-xs text-gray-500">{i.email} · {new Date(i.createdAt).toLocaleString()}</p>
          <p className="my-4 whitespace-pre-wrap">{i.message}</p>
          {i.reply && <p className="mb-3 whitespace-pre-wrap rounded-lg bg-gray-50 p-3">Last reply — {i.reply}</p>}
          <form onSubmit={async e => {
            e.preventDefault();
            const form = e.currentTarget;
            const reply = String(new FormData(form).get("reply")).trim();
            if (reply && confirm("Send reply to " + i.email + "?") &&
              await update("reply-"+i._id, "Sending reply...", () => replyToInquiry(i._id, reply), "Reply sent.")) form.reset();
          }}>
            <fieldset disabled={busy || loading}>
              <textarea name="reply" required maxLength={5000} aria-label="Reply" placeholder="Write a reply…" className="w-full rounded-lg border border-gray-200 p-3"/>
              <div className="mt-2 flex flex-wrap gap-4">
                <button className="rounded-lg bg-neutral-800 px-4 py-2 text-white">{pending === "reply-"+i._id ? <Pending>Sending...</Pending> : "Send reply"}</button>
                <button type="button" onClick={() => update("status-"+i._id, "Updating inquiry...", () => setStatus(i._id, i.status === "archived" ? (i.reply ? "replied" : "new") : "archived"), "Status updated.")}>
                  {pending === "status-"+i._id ? <Pending>Updating...</Pending> : i.status === "archived" ? "Restore" : "Archive"}
                </button>
                <button type="button" className="text-red-700" onClick={() => {
                  if (confirm("Delete this inquiry permanently?")) void update("delete-"+i._id, "Deleting inquiry...", () => removeInquiry(i._id), "Inquiry deleted.");
                }}>{pending === "delete-"+i._id ? <Pending>Deleting...</Pending> : "Delete"}</button>
              </div>
            </fieldset>
          </form>
        </details>
      ))}
    </section>
  );
}
