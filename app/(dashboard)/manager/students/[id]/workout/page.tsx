'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft } from 'lucide-react';
import { StudentWorkoutAssignment } from '@/components/workout/StudentWorkoutAssignment';

export default function ManagerStudentWorkoutPage() {
  const params = useParams();
  const router = useRouter();
  const studentId = parseInt(params.id as string, 10);

  const { data: student, isLoading: studentLoading } = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => studentApi.getById(studentId),
  });

  if (studentLoading || !student) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" type="button" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Antrenman planı</h1>
          <p className="text-muted-foreground">
            {student.user_info?.first_name} {student.user_info?.last_name}
          </p>
        </div>
      </div>

      <StudentWorkoutAssignment studentId={studentId} />
    </div>
  );
}
