import { useState } from 'react';
import { Plus, X, Star, Trash2 } from 'lucide-react';
import type { TravelReview, ItineraryDay } from '../../types';
import { reviewsApi } from '../../api/client';
import { useStore } from '../../store/useStore';
import { CURRENCY_SYMBOLS } from './ReviewDetail';

interface Props {
  countryCode: string;
  countryName: string;
  existing?: TravelReview;
  onClose: () => void;
}

const MOODS = ['설렘', '낭만', '경이로움', '자유로움', '열정', '차분함', '평화로움', '황홀함'];

// Country → default currency
const COUNTRY_CURRENCY: Record<string, string> = {
  JP: 'JPY', KR: 'KRW', US: 'USD', GB: 'GBP',
  FR: 'EUR', DE: 'EUR', IT: 'EUR', ES: 'EUR', GR: 'EUR',
  PT: 'EUR', NL: 'EUR', AT: 'EUR', BE: 'EUR', FI: 'EUR',
  TH: 'THB', VN: 'VND', SG: 'SGD', MY: 'MYR',
  ID: 'IDR', PH: 'PHP', CN: 'CNY', HK: 'HKD',
  AU: 'AUD', NZ: 'NZD', CA: 'CAD', CH: 'CHF',
  IN: 'INR', MA: 'MAD', PE: 'PEN', IS: 'ISK', BR: 'BRL', MX: 'MXN',
};

const SUPPORTED_CURRENCIES = [
  'KRW', 'JPY', 'USD', 'EUR', 'GBP', 'CNY', 'AUD', 'NZD',
  'THB', 'VND', 'SGD', 'HKD', 'MYR', 'IDR', 'PHP',
  'INR', 'CHF', 'CAD', 'BRL', 'MXN', 'MAD', 'PEN', 'ISK',
];

interface ExpenseDayForm {
  date: string;
  items: { description: string; amount: string }[];
}

export default function ReviewForm({ countryCode, countryName, existing, onClose }: Props) {
  const { addReview, updateReview } = useStore();
  const [loading, setLoading] = useState(false);

  const [region, setRegion] = useState(existing?.region ?? '');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [startDate, setStartDate] = useState(existing?.visited_dates.start ?? '');
  const [endDate, setEndDate] = useState(existing?.visited_dates.end ?? '');
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState(0);
  const [description, setDescription] = useState(existing?.description ?? '');
  const [highlights, setHighlights] = useState<string[]>(existing?.highlights ?? ['']);
  const [tips, setTips] = useState<string[]>(existing?.tips ?? ['']);
  const [mood, setMood] = useState(existing?.mood ?? '');
  const [photos, setPhotos] = useState<string[]>(existing?.photos ?? ['']);

  // Itinerary state
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(
    existing?.itinerary ?? [{ day: 1, location: '', activities: [''] }]
  );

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
  const addItineraryDay = () =>
    setItinerary(days => [...days, { day: days.length + 1, location: '', activities: [''] }]);
  const removeItineraryDay = (i: number) =>
    setItinerary(days => days.filter((_, idx) => idx !== i).map((d, idx) => ({ ...d, day: idx + 1 })));

  // Expense state
  const [expenseCurrency, setExpenseCurrency] = useState(
    existing?.expense_currency ?? COUNTRY_CURRENCY[countryCode] ?? 'USD'
  );
  const [expenseDays, setExpenseDays] = useState<ExpenseDayForm[]>(
    existing?.expenses?.map(d => ({
      date: d.date,
      items: d.items.map(i => ({ description: i.description, amount: i.amount.toString() })),
    })) ?? []
  );

  // --- List helpers ---
  const updateList = (setter: React.Dispatch<React.SetStateAction<string[]>>, i: number, val: string) =>
    setter(list => list.map((v, idx) => (idx === i ? val : v)));
  const addToList = (setter: React.Dispatch<React.SetStateAction<string[]>>) =>
    setter(list => [...list, '']);
  const removeFromList = (setter: React.Dispatch<React.SetStateAction<string[]>>, i: number) =>
    setter(list => list.filter((_, idx) => idx !== i));

  // --- Expense helpers ---
  const addDay = () =>
    setExpenseDays(d => [...d, { date: '', items: [{ description: '', amount: '' }] }]);

  const removeDay = (i: number) =>
    setExpenseDays(d => d.filter((_, idx) => idx !== i));

  const updateDayDate = (i: number, date: string) =>
    setExpenseDays(d => d.map((day, idx) => (idx === i ? { ...day, date } : day)));

  const addItem = (dayIdx: number) =>
    setExpenseDays(d => d.map((day, i) =>
      i === dayIdx ? { ...day, items: [...day.items, { description: '', amount: '' }] } : day
    ));

  const removeItem = (dayIdx: number, itemIdx: number) =>
    setExpenseDays(d => d.map((day, i) =>
      i === dayIdx ? { ...day, items: day.items.filter((_, j) => j !== itemIdx) } : day
    ));

  const updateItem = (dayIdx: number, itemIdx: number, field: 'description' | 'amount', val: string) =>
    setExpenseDays(d => d.map((day, i) =>
      i === dayIdx
        ? { ...day, items: day.items.map((item, j) => j === itemIdx ? { ...item, [field]: val } : item) }
        : day
    ));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      country_code: countryCode,
      country_name: countryName,
      region: region || undefined,
      title,
      visited_dates: { start: startDate, end: endDate },
      rating,
      photos: photos.filter(Boolean),
      description,
      highlights: highlights.filter(Boolean),
      tips: tips.filter(Boolean),
      mood: mood || undefined,
      expense_currency: expenseCurrency,
      itinerary: itinerary.filter(d => d.location).map(d => ({
        ...d,
        activities: d.activities.filter(Boolean),
      })),
      expenses: expenseDays
        .filter(d => d.date)
        .map(d => ({
          date: d.date,
          items: d.items
            .filter(i => i.description && i.amount)
            .map(i => ({ description: i.description, amount: parseFloat(i.amount) || 0 })),
        }))
        .filter(d => d.items.length > 0),
    };
    try {
      if (existing) {
        const updated = await reviewsApi.update(existing.id, payload);
        updateReview(updated);
      } else {
        const created = await reviewsApi.create(payload);
        addReview(created);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sym = CURRENCY_SYMBOLS[expenseCurrency] ?? expenseCurrency;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in">
      <h3 className="text-base font-bold text-white">
        {existing ? '여행 후기 수정' : `${countryName} 여행 후기 작성`}
      </h3>

      <Field label="지역 (선택)">
        <input
          value={region}
          onChange={e => setRegion(e.target.value)}
          placeholder="예: 파리 & 니스, 리옹 & 보르도"
          className={inputClass}
        />
      </Field>

      <Field label="제목">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          placeholder="예: 파리의 봄, 잊을 수 없는 10일"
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

      {/* Rating */}
      <Field label="별점">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setHoverRating(i)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(i)}
            >
              <Star
                size={22}
                className={`transition-colors ${i <= (hoverRating || rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`}
              />
            </button>
          ))}
          <span className="text-sm text-amber-400 ml-1 font-semibold">{(hoverRating || rating).toFixed(1)}</span>
        </div>
      </Field>

      {/* Mood */}
      <Field label="여행 감정">
        <div className="flex flex-wrap gap-2">
          {MOODS.map(m => (
            <button
              key={m}
              type="button"
              onClick={() => setMood(mood === m ? '' : m)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                mood === m
                  ? 'bg-amber-500/30 border-amber-500/50 text-amber-300'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </Field>

      <Field label="후기">
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          required
          rows={3}
          placeholder="여행의 느낌, 기억에 남는 순간들을 자유롭게..."
          className={`${inputClass} resize-none`}
        />
      </Field>

      {/* Highlights */}
      <Field label="하이라이트">
        <div className="space-y-2">
          {highlights.map((h, i) => (
            <div key={i} className="flex gap-2">
              <input value={h} onChange={e => updateList(setHighlights, i, e.target.value)} placeholder="예: 에펠탑 야경" className={`${inputClass} flex-1`} />
              <button type="button" onClick={() => removeFromList(setHighlights, i)} className="text-gray-500 hover:text-red-400 transition-colors"><X size={14} /></button>
            </div>
          ))}
          <button type="button" onClick={() => addToList(setHighlights)} className={addBtnClass}><Plus size={13} /> 추가</button>
        </div>
      </Field>

      {/* Tips */}
      <Field label="여행 팁">
        <div className="space-y-2">
          {tips.map((t, i) => (
            <div key={i} className="flex gap-2">
              <input value={t} onChange={e => updateList(setTips, i, e.target.value)} placeholder="예: 박물관 패스 구매 추천" className={`${inputClass} flex-1`} />
              <button type="button" onClick={() => removeFromList(setTips, i)} className="text-gray-500 hover:text-red-400 transition-colors"><X size={14} /></button>
            </div>
          ))}
          <button type="button" onClick={() => addToList(setTips)} className={addBtnClass}><Plus size={13} /> 추가</button>
        </div>
      </Field>

      {/* Photos */}
      <Field label="사진 URL (선택)">
        <div className="space-y-2">
          {photos.map((p, i) => (
            <div key={i} className="flex gap-2">
              <input value={p} onChange={e => updateList(setPhotos, i, e.target.value)} placeholder="https://..." className={`${inputClass} flex-1`} />
              <button type="button" onClick={() => removeFromList(setPhotos, i)} className="text-gray-500 hover:text-red-400 transition-colors"><X size={14} /></button>
            </div>
          ))}
          <button type="button" onClick={() => addToList(setPhotos)} className={addBtnClass}><Plus size={13} /> 사진 추가</button>
        </div>
      </Field>

      {/* ─── 일자별 일정 ─── */}
      <Field label="일자별 일정">
        <div className="space-y-3">
          {itinerary.map((day, dayIdx) => (
            <div key={dayIdx} className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0">
                  {day.day}
                </span>
                <input
                  value={day.location}
                  onChange={e => updateItineraryDay(dayIdx, 'location', e.target.value)}
                  placeholder="방문 도시"
                  className={`${inputClass} flex-1`}
                />
                <button type="button" onClick={() => removeItineraryDay(dayIdx)} className="text-gray-500 hover:text-red-400 transition-colors">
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
          <button type="button" onClick={addItineraryDay} className={addBtnClass}>
            <Plus size={13} /> 일정 추가
          </button>
        </div>
      </Field>

      {/* ─── 여행 경비 ─── */}
      <div className="border-t border-white/10 pt-5">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">여행 경비</label>
          <select
            value={expenseCurrency}
            onChange={e => setExpenseCurrency(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-green-500/50"
          >
            {SUPPORTED_CURRENCIES.map(c => (
              <option key={c} value={c}>{c} ({CURRENCY_SYMBOLS[c] ?? c})</option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {expenseDays.map((day, dayIdx) => {
            const dayTotal = day.items.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
            return (
              <div key={dayIdx} className="bg-white/5 rounded-xl border border-white/5 overflow-hidden">
                {/* Day header */}
                <div className="flex items-center gap-2 px-3 py-2 bg-white/3 border-b border-white/5">
                  <input
                    type="date"
                    value={day.date}
                    onChange={e => updateDayDate(dayIdx, e.target.value)}
                    className="bg-transparent text-xs text-gray-300 focus:outline-none flex-1"
                  />
                  {dayTotal > 0 && (
                    <span className="text-xs text-green-400 font-medium">
                      {sym}{dayTotal % 1 === 0 ? dayTotal.toLocaleString() : dayTotal.toFixed(2)}
                    </span>
                  )}
                  <button type="button" onClick={() => removeDay(dayIdx)} className="text-gray-500 hover:text-red-400 transition-colors ml-1">
                    <Trash2 size={12} />
                  </button>
                </div>

                {/* Items */}
                <div className="p-3 space-y-2">
                  {day.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="flex gap-2">
                      <input
                        value={item.description}
                        onChange={e => updateItem(dayIdx, itemIdx, 'description', e.target.value)}
                        placeholder="사용처"
                        className={`${inputClass} flex-1 py-1.5 text-xs`}
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <input
                          type="number"
                          value={item.amount}
                          onChange={e => updateItem(dayIdx, itemIdx, 'amount', e.target.value)}
                          placeholder="0"
                          className={`${inputClass} w-24 py-1.5 text-xs text-right`}
                        />
                        <span className="text-xs text-gray-500 w-8 shrink-0">{sym}</span>
                      </div>
                      <button type="button" onClick={() => removeItem(dayIdx, itemIdx)} className="text-gray-500 hover:text-red-400 transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  <button type="button" onClick={() => addItem(dayIdx)} className={`${addBtnClass} text-xs`}>
                    <Plus size={11} /> 항목 추가
                  </button>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={addDay}
            className="w-full py-2 rounded-xl border border-dashed border-green-500/30 text-green-400/70 hover:text-green-400 hover:border-green-500/50 transition-colors text-xs flex items-center justify-center gap-1.5"
          >
            <Plus size={13} /> 날짜 추가
          </button>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-colors text-sm">
          취소
        </button>
        <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-white font-semibold transition-colors text-sm disabled:opacity-50">
          {loading ? '저장 중...' : existing ? '수정 완료' : '후기 저장'}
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

const inputClass = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50 transition-colors';
const addBtnClass = 'flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-400 transition-colors py-1';
