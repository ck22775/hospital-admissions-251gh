
import { Header } from '@/components/Header';
import { UserCard } from '@/components/admin/UserCard';
import { useAdminPanel } from '@/hooks/useAdminPanel';

export function AdminPanel() {
  const { profiles, loading, handleApproveUser, handleRejectUser, handleToggleActive } = useAdminPanel();

  if (loading) {
    return <div className="flex justify-center p-8">Φόρτωση...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Διαχείριση Χρηστών</h1>
          
          <div className="grid gap-4">
            {profiles.map((profile) => (
              <UserCard
                key={profile.id}
                profile={profile}
                onApproveUser={handleApproveUser}
                onRejectUser={handleRejectUser}
                onToggleActive={handleToggleActive}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
