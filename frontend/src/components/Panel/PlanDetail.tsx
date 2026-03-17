import { MapPin, Calendar, Wallet, StickyNote, Pencil, Trash2, ChevronRight } from 'lucide-react';
import type { TravelPlan } from '../../types';

interface Props {
  plan: TravelPlan;
  onEdit: () => void;
  onDelete: () => void;
  onCityEnter?: (city: string) => void;
  onCityLeave?: () => void;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  KRW: '₩', USD: '$', EUR: '€', JPY: '¥',
};

export default function PlanDetail({ plan, onEdit, onDelete, onCityEnter, onCityLeave }: Props) {
  const symbol = CURRENCY_SYMBOLS[plan.budget_currency] ?? plan.budget_currency;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Title + Actions */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-white leading-snug">{plan.title}</h3>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Meta info */}
      <div className="space-y-2.5">
        <InfoRow icon={<Calendar size={14} />} label="기간">
          {plan.planned_dates.start} ~ {plan.planned_dates.end}
        </InfoRow>
        {plan.budget && (
          <InfoRow icon={<Wallet size={14} />} label="예산">
            {symbol}{plan.budget.toLocaleString()}
          </InfoRow>
        )}
        {plan.places.length > 0 && (
          <InfoRow icon={<MapPin size={14} />} label="방문지">
            <div className="flex flex-wrap gap-1.5 mt-1">
              {plan.places.map((place, i) => (
                <span key={i} className="px-2.5 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-medium border border-blue-500/30">
                  {place}
                </span>
              ))}
            </div>
          </InfoRow>
        )}
      </div>

      {/* Itinerary */}
      {plan.itinerary.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">일자별 일정</h4>
          <div className="space-y-2">
            {plan.itinerary.map((day) => (
              <div key={day.day} className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-6 rounded-full bg-blue-500/30 text-blue-300 text-xs font-bold flex items-center justify-center shrink-0">
                    {day.day}
                  </span>
                  <button
                    onMouseEnter={() => onCityEnter?.(day.location)}
                    onMouseLeave={() => onCityLeave?.()}
                    className="flex items-center gap-1 text-sm font-semibold text-white hover:text-blue-300 transition-colors group"
                  >
                    <MapPin size={12} className="text-blue-400/60 group-hover:text-blue-400 transition-colors" />
                    {day.location}
                  </button>
                </div>
                <ul className="space-y-1 pl-8">
                  {day.activities.map((act, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-gray-400">
                      <ChevronRight size={11} className="mt-0.5 shrink-0 text-blue-400" />
                      {act}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {plan.notes && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            <StickyNote size={12} />
            메모
          </div>
          <p className="text-sm text-gray-300 bg-white/5 rounded-xl p-3 border border-white/5 leading-relaxed">
            {plan.notes}
          </p>
        </div>
      )}

      <p className="text-xs text-gray-600">작성일 {plan.created_at}</p>
    </div>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-gray-500 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-gray-500 block mb-0.5">{label}</span>
        <div className="text-sm text-gray-200">{children}</div>
      </div>
    </div>
  );
}
