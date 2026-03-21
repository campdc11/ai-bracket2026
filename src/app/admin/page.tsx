import AdminForm from "@/components/AdminForm";
import BracketEntry from "@/components/BracketEntry";

export default function AdminPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Admin</h2>
      <BracketEntry />
      <AdminForm />
    </div>
  );
}
