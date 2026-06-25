'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Users, Mail, Calendar, UtensilsCrossed, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TrainerStudentsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: students, isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  });

  const filteredStudents = students?.filter(
    (student) =>
      student.user_info.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.user_info.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Öğrencilerim</h1>
        <p className="text-muted-foreground">{students?.length || 0} öğrenci</p>
      </div>

      <Input
        placeholder="Öğrenci ara..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="max-w-md"
      />

      {!filteredStudents || filteredStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Öğrenci bulunamadı"
          description="Henüz atanmış öğrenciniz yok"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredStudents.map((student) => (
            <Card key={student.id} className="border-border/50 hover:border-primary/30 transition-colors">
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">
                    {student.user_info.first_name} {student.user_info.last_name}
                  </h3>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <Mail className="h-4 w-4 mr-2" />
                    {student.user_info.email}
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Users className="h-4 w-4 mr-2" />
                    {student.user_info.phone_number}
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date(student.dogum_tarihi).toLocaleDateString('tr-TR')}
                  </div>
                </div>

                <div className="pt-3 border-t border-border/50 space-y-2">
                  <div className="text-xs text-muted-foreground">{student.salon_adi}</div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => router.push(`/trainer/students/${student.id}/workout`)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Dumbbell className="h-4 w-4 mr-2" />
                      Antrenman Planı
                    </Button>
                    <Button
                      onClick={() => router.push(`/trainer/students/${student.id}/nutrition`)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <UtensilsCrossed className="h-4 w-4 mr-2" />
                      Beslenme
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


