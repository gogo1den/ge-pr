import { useState } from 'react';
import { Map, Calendar, Wallet, MapPin, ChevronDown, ChevronUp, Trash2, Pencil } from 'lucide-react';
import { useStore } from '../store/useStore';
import { plansApi } from '../api/client';
import type { TravelPlan } from '../types';

const CURRENCY_SYMBOLS: Record<string, string> = { KRW: '₩', USD: '$', EUR: '€', JPY: '¥' };

export default function PlansPage() {
  const { plans, deletePlan } = useStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('이 여행 계획을 삭제할까요?')) return;
    await plansApi.delete(id);
    deletePlan(id);
  };

  if (plans.length === 0) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Map size={48} className="text-blue-400/40 mx-auto" />
          <p className="text-white font-semibold text-lg">아직 여행 계획이 없어요</p>
          <p className="text-gray-500 text-sm">지구본에서 나라를 클릭해 계획을 추가해 보세요!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-8 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Map size={22} className="text-blue-400" />
          <h1 className="text-2xl font-bold text-white">여행 계획</h1>
          <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm font-medium">
            {plans.length}개
          </span>
        </div>

        <div className="space-y-4">
          {plans.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              expanded={expandedId === plan.id}
              onToggle={() => setExpandedId(expandedId === plan.id ? null : plan.id)}
              onDelete={() => handleDelete(plan.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PlanCard({ plan, expanded, onToggle, onDelete }: {
  plan: TravelPlan;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const symbol = CURRENCY_SYMBOLS[plan.budget_currency] ?? plan.budget_currency;
  const daysDiff = Math.ceil(
    (new Date(plan.planned_dates.end).getTime() - new Date(plan.planned_dates.start).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-colors">
      {/* Card header */}
      <div className="p-5 cursor-pointer" onClick={onToggle}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-blue-300 bg-blue-500/20 px-2.5 py-0.5 rounded-full">
                {plan.country_name}
              </span>
              <span className="text-xs text-gray-500">{daysDiff}일</span>
            </div>
            <h3 className="text-white font-semibold truncate">{plan.title}</h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={e => { e.stopPropagation(); onDelete(); }}
              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 size={14} />
            </button>
            {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-400">
          <span className="flex items-center gap-1.5">
            <Calendar size={13} />
            {plan.planned_dates.start} ~ {plan.planned_dates.end}
          </span>
          {plan.budget && (
            <span className="flex items-center gap-1.5">
              <Wallet size={13} />
              {symbol}{plan.budget.toLocaleString()}
            </span>
          )}
          {plan.places.length > 0 && (
            <span className="flex items-center gap-1.5">
              <MapPin size={13} />
              {plan.places.slice(0, 3).join(', ')}
              {plan.places.length > 3 && ` 외 ${plan.places.length - 3}`}
            </span>
          )}
        </div>
      </div>

      {/* Expanded itinerary */}
      {expanded && plan.itinerary.length > 0 && (
        <div className="border-t border-white/10 px-5 py-4 bg-white/3">
          <div className="grid gap-3">
            {plan.itinerary.map(day => (
              <div key={day.day} className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-blue-500/30 text-blue-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {day.day}
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{day.location}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{day.activities.join(' · ')}</p>
                </div>
              </div>
            ))}
          </div>
          {plan.notes && (
            <p className="mt-4 text-xs text-gray-500 bg-white/5 rounded-xl p-3 border border-white/5">
              📝 {plan.notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
