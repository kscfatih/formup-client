'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { salonApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Building2 } from 'lucide-react';

export function SalonFilter() {
  const { selectedSalonId, setSelectedSalonId } = useManagerStore();
  
  const { data: salons, isLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  // Tek salon varsa otomatik seç
  useEffect(() => {
    if (salons && salons.length === 1 && !selectedSalonId) {
      setSelectedSalonId(salons[0].id);
    }
  }, [salons, selectedSalonId, setSelectedSalonId]);

  // Tek salon varsa filter gösterme
  if (!salons || salons.length <= 1) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg animate-pulse">
        <div className="h-4 w-4 bg-muted-foreground/20 rounded" />
        <div className="h-4 w-32 bg-muted-foreground/20 rounded" />
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border/50">
      <Label htmlFor="salon-filter" className="flex items-center gap-2 text-sm font-medium whitespace-nowrap">
        <Building2 className="h-4 w-4 text-primary" />
        <span className="hidden md:inline">Salon Seçimi:</span>
        <span className="md:hidden">Salon:</span>
      </Label>
      <Select
        value={selectedSalonId?.toString() || 'all'}
        onValueChange={(value) => setSelectedSalonId(value === 'all' ? null : parseInt(value))}
      >
        <SelectTrigger id="salon-filter" className="w-full md:w-64">
          <SelectValue placeholder="Tüm salonlar" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tüm Salonlar</SelectItem>
          {salons.map((salon) => (
            <SelectItem key={salon.id} value={salon.id.toString()}>
              {salon.adi}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

