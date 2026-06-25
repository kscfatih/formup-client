'use client';

import { ProfilePageContainer } from '@/components/shared/ProfilePageContainer';

export default function StudentProfilePage() {
  return (
    <ProfilePageContainer allowedRole="ogrenci" roleLabel="Öğrenci" />
  );
}

