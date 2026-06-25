'use client';

import dynamic from 'next/dynamic';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

export const ScheduleCalendar = dynamic(
  () => import('./ScheduleCalendar').then((mod) => ({ default: mod.ScheduleCalendar })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    ),
  }
);
