import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { TravelPlan, ItineraryDay } from '../../types';
import { plansApi } from '../../api/client';
import { useStore } from '../../store/useStore';

interface Props {
  countryCode: string;
  countryName: string;
  existing?: TravelPlan;
  onClose: () => void;
}

export default function PlanForm({ countryCode, countryName, existing, onClose }: Props) {
  const { addPlan, updatePlan } = useStore();
  const [loading, setLoading] = useState(false);

  const [region, setRegion] = useState(existing?.region ?? '');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [startDate, setStartDate] = useState(existing?.planned_dates.start ?? '');
  const [endDate, setEndDate] = useState(existing?.planned_dates.end ?? '');
  const [budget, setBudget] = useState(existing?.budget?.toString() ?? '');
  const [currency, setCurrency] = useState(existing?.budget_currency ?? 'KRW');
  const [places, setPlaces] = useState<string[]>(existing?.places ?? ['']);
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(
    existing?.itinerary ?? [{ day: 1, location: '', activities: [''] }]
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');

  const updatePlace = (i: number, val: string) =>
    setPlaces(p => p.map((v, idx) => (idx === i ? val : v)));
  const addPlace = () => setPlaces(p => [...p, '']);
  const removePlace = (i: number) => setPlaces(p => p.filter((_, idx) => idx !== i));

  const updateItineraryDay = (i: number, field: keyof ItineraryDay, val: unknown) =>
    setItinerary(days => days.map((d, idx) => idx === i ? { ...d, [field]: val } : d));
  const updateActivity = (dayIdx: number, actIdx: number, val: string) =>
    setItinerary(days => days.map((d, i) =>
      i === dayIdx ? { ...d, activities: d.activities.map((a, j) => j === actIdx ? val : a) } : d
    ));
  const addActivity = (dayIdx: number) =>
    setItinerary(days => days.map((d, i) => i === dayIdx ? { ...d, activities: [...d.activities, ''] } : d));
  const removeActivity = (dayIdx: number, actIdx: number) =>
    setItinerary(days => days.map((d, i) =>
      i === dayIdx ? { ...d, activities: d.activities.filter((_, j) => j !== actIdx) } : d
    ));
  const addDay = () =>
    setItinerary(days => [...days, { day: days.length + 1, location: '', activities: [''] }]);
  const removeDay = (i: number) =>
    setItinerary(days => days.filter((_, idx) => idx !== i).map((d, idx) => ({ ...d, day: idx + 1 })));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      country_code: countryCode,
      country_name: countryName,
      region: region || undefined,
      title,
      planned_dates: { start: startDate, end: endDate },
      budget: budget ? parseInt(budget) : undefined,
      budget_currency: currency,
      places: places.filter(Boolean),
      itinerary: itinerary.filter(d => d.location).map(d => ({
        ...d,
        activities: d.activities.filter(Boolean),
      })),
      notes: notes || undefined,
    };
    try {
      if (existing) {
        const updated = await plansApi.update(existing.id, payload);
        updatePlan(updated);
      } else {
        const created = await plansApi.create(payload);
        addPlan(created);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in">
      <h3 className="text-base font-bold text-white">
        {existing ? '여행 계획 수정' : `${countryName} 여행 계획 세우기`}
      </h3>

      <Field label="지역 (선택)">
        <input
          value={region}
          onChange={e => setRegion(e.target.value)}
          placeholder="예: 도쿄 & 교토, 홋카이도 겨울"
          className={inputClass}
        />
      </Field>

      <Field label="제목">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          placeholder="예: 도쿄 벚꽃 여행"
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="출발일">
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className={inputClass} />
        </Field>
        <Field label="귀국일">
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="예산">
          <input
            type="number"
            value={budget}
            onChange={e => setBudget(e.target.value)}
            placeholder="0"
            className={inputClass}
          />
        </Field>
        <Field label="통화">
          <select value={currency} onChange={e => setCurrency(e.target.value)} className={inputClass}>
            <option value="KRW">KRW (₩)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="JPY">JPY (¥)</option>
          </select>
        </Field>
      </div>

      {/* Places */}
      <Field label="방문 도시">
        <div className="space-y-2">
          {places.map((p, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={p}
                onChange={e => updatePlace(i, e.target.value)}
                placeholder="도시명"
                className={`${inputClass} flex-1`}
              />
              <button type="button" onClick={() => removePlace(i)} className="text-gray-500 hover:text-red-400 transition-colors">
                <X size={14} />
              </button>
            </div>
          ))}
          <button type="button" onClick={addPlace} className={addBtnClass}>
            <Plus size={13} /> 도시 추가
          </button>
        </div>
      </Field>

      {/* Itinerary */}
      <Field label="일자별 일정">
        <div className="space-y-3">
          {itinerary.map((day, dayIdx) => (
            <div key={dayIdx} className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500/30 text-blue-300 text-xs font-bold flex items-center justify-center shrink-0">
                  {day.day}
                </span>
                <input
                  value={day.location}
                  onChange={e => updateItineraryDay(dayIdx, 'location', e.target.value)}
                  placeholder="장소"
                  className={`${inputClass} flex-1`}
                />
                <button type="button" onClick={() => removeDay(dayIdx)} className="text-gray-500 hover:text-red-400 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="space-y-1.5 pl-8">
                {day.activities.map((act, actIdx) => (
                  <div key={actIdx} className="flex gap-2">
                    <input
                      value={act}
                      onChange={e => updateActivity(dayIdx, actIdx, e.target.value)}
                      placeholder="활동"
                      className={`${inputClass} flex-1 text-xs py-1.5`}
                    />
                    <button type="button" onClick={() => removeActivity(dayIdx, actIdx)} className="text-gray-500 hover:text-red-400 transition-colors">
                      <X size={12} />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => addActivity(dayIdx)} className={`${addBtnClass} text-xs py-1`}>
                  <Plus size={11} /> 활동 추가
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={addDay} className={addBtnClass}>
            <Plus size={13} /> 일정 추가
          </button>
        </div>
      </Field>

      <Field label="메모">
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={3}
          placeholder="준비 사항, 주의점 등..."
          className={`${inputClass} resize-none`}
        />
      </Field>

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors text-sm">
          취소
        </button>
        <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-semibold transition-colors text-sm disabled:opacity-50">
          {loading ? '저장 중...' : existing ? '수정 완료' : '계획 저장'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-400">{label}</label>
      {children}
    </div>
  );
}

const inputClass = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-colors';
const addBtnClass = 'flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-400 transition-colors py-1.5';
