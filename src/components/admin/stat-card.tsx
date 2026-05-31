import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
}

export function StatCard({ title, value, subtitle, icon: Icon, color }: StatCardProps) {
  return (
    <Card className="glass-card border-white/5">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', color || 'bg-primary/20 text-primary')}>
            <Icon size={20} />
          </div>
        </div>
        <p className="text-3xl font-bold text-white">{value}</p>
        <p className="text-muted-foreground text-sm mt-1">{title}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}
