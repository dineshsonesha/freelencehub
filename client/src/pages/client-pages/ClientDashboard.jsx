import Header from "@/components/client-components/ClientHeader";
import Sidebar from "@/components/client-components/ClientSidebar";

export default function ClientDashboard() {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <div className="flex-1 overflow-y-auto p-8 space-y-8">

        </div>
      </main>
    </div>
  );
}
