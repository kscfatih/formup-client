'use client';

import { ProfilePageContainer } from '@/components/shared/ProfilePageContainer';

export default function ManagerProfilePage() {
  return (
    <ProfilePageContainer
      allowedRole="salon_yoneticisi"
      roleLabel="Salon Yöneticisi"
    />
  );
}

