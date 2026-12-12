import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";

import AdminSidebar from "@/components/admin/SidebarSection";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getAdminSession())) redirect("/admin");
  return (
    <div className="flex min-h-screen w-full bg-[#f4f4f4]">
      <AdminSidebar />

      <main className="min-w-0 flex-1 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
