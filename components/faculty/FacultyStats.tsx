'use client';

import { Award, BookOpen, MonitorPlay, Users } from 'lucide-react';
import CountUp from '@/components/motion/CountUp';
import type { FacultyStat } from '@/lib/faculty';

const ICONS = [
  <Users key="u" size={40} strokeWidth={1.6} className="text-[#4a3fe8]" />,
  <MonitorPlay key="m" size={40} strokeWidth={1.6} className="text-[#12b886]" />,
  <BookOpen key="b" size={40} strokeWidth={1.6} className="text-[#4a3fe8]" />,
  <Award key="a" size={40} strokeWidth={1.6} className="text-[#7c3aed]" />,
];

export default function FacultyStats({ stats }: { stats: FacultyStat[] }) {
  return (
    <div className="fac-stats">
      {stats.slice(0, 4).map((s, i) => (
        <div key={s.label} className="fac-stat">
          {ICONS[i]}
          <div>
            <div className="fac-stat-num"><CountUp value={s.value} suffix={s.suffix} /></div>
            <div className="fac-stat-label">{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
