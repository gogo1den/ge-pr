import { Calendar, Star, Pencil, Trash2, Lightbulb, Sparkles, Wallet, RefreshCw, MapPin, ChevronRight } from 'lucide-react';
import type { TravelReview, DailyExpense } from '../../types';
import { useExchangeRate } from '../../hooks/useExchangeRate';

interface Props {
  review: TravelReview;
  onEdit: () => void;
  onDelete: () => void;
  onCityEnter?: (city: string) => void;
  onCityLeave?: () => void;
}

const MOOD_EMOJI: Record<string, string> = {
  '설렘': '✨', '낭만': '💕', '경이로움': '🌟', '자유로움': '🦋',
  '열정': '🔥', '차분함': '☕', '평화로움': '🌸', '황홀함': '💫',
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  KRW: '₩', JPY: '¥', USD: '$', EUR: '€', GBP: '£',
  CNY: '¥', AUD: 'A$', NZD: 'NZ$', THB: '฿', VND: '₫',
  SGD: 'S$', HKD: 'HK$', MYR: 'RM', IDR: 'Rp', PHP: '₱',
  INR: '₹', CHF: 'CHF', CAD: 'C$', MXN: 'MX$',
  MAD: 'MAD', PEN: 'S/.', ISK: 'kr', BRL: 'R$',
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={14}
          className={i <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}
        />
      ))}
      <span className="text-sm font-semibold text-amber-400 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

function formatAmount(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? currency;
  // No decimal for integer-heavy currencies
  const noDecimal = ['JPY', 'KRW', 'VND', 'IDR', 'KRW'].includes(currency);
  const formatted = noDecimal
    ? Math.round(amount).toLocaleString()
    : amount % 1 === 0
    ? amount.toLocaleString()
    : amount.toFixed(2);
  return `${sym}${formatted}`;
}

function ExpenseSection({ expenses, currency }: { expenses: DailyExpense[]; currency: string }) {
  const { rate, loading, error } = useExchangeRate(currency);
  const sym = CURRENCY_SYMBOLS[currency] ?? currency;
  const isKRW = currency === 'KRW';

  const grandTotal = expenses.reduce(
    (sum, day) => sum + day.items.reduce((s, item) => s + item.amount, 0),
    0
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          <Wallet size={12} className="text-green-400" />
          여행 경비
          <span className="px-2 py-0.5 bg-white/5 rounded text-gray-500 font-normal normal-case tracking-normal">
            {currency}
          </span>
        </div>
        {loading && <RefreshCw size={11} className="text-gray-600 animate-spin" />}
        {!loading && !error && rate && !isKRW && (
          <span className="text-xs text-gray-600">
            {sym}1 = ₩{rate < 10 ? rate.toFixed(4) : rate < 100 ? rate.toFixed(2) : Math.round(rate).toLocaleString()}
            <span className="text-gray-700 ml-1">(실시간)</span>
          </span>
        )}
        {error && <span className="text-xs text-red-500/60">환율 조회 실패</span>}
      </div>

      {/* Daily breakdown */}
      <div className="space-y-2.5">
        {expenses.map((day, i) => {
          const dayTotal = day.items.reduce((s, item) => s + item.amount, 0);
          const dayKRW = rate && !isKRW ? Math.round(dayTotal * rate) : null;

          return (
            <div key={i} className="bg-white/5 rounded-xl border border-white/5 overflow-hidden">
              {/* Day header */}
              <div className="px-3 py-2 bg-white/3 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-300">{day.date}</span>
                <span className="text-xs text-gray-500">{day.items.length}건</span>
              </div>

              {/* Items */}
              <div className="px-3 pt-2 pb-1 space-y-1.5">
                {day.items.map((item, j) => (
                  <div key={j} className="flex justify-between items-center gap-2">
                    <span className="text-xs text-gray-400 truncate">{item.description}</span>
                    <span className="text-xs text-gray-300 font-medium shrink-0">
                      {formatAmount(item.amount, currency)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Daily total */}
              <div className="mx-3 mt-1.5 mb-2.5 pt-1.5 border-t border-white/8 flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-400">일 합계</span>
                <div className="text-right">
                  <span className="text-xs font-bold text-green-400">
                    {formatAmount(dayTotal, currency)}
                  </span>
                  {dayKRW !== null && (
                    <span className="text-xs text-gray-500 ml-2">
                      ≈ ₩{dayKRW.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Grand total */}
        <div className="flex justify-between items-center p-3.5 bg-green-500/10 rounded-xl border border-green-500/20">
          <span className="text-sm font-bold text-white">총 합계</span>
          <div className="text-right">
            <div className="text-sm font-bold text-green-400">
              {formatAmount(grandTotal, currency)}
            </div>
            {rate && !isKRW && (
              <div className="text-xs text-gray-400 mt-0.5">
                ≈ ₩{Math.round(grandTotal * rate).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReviewDetail({ review, onEdit, onDelete, onCityEnter, onCityLeave }: Props) {
  const moodEmoji = review.mood ? (MOOD_EMOJI[review.mood] ?? '') : '';
  const hasExpenses = review.expenses && review.expenses.length > 0;
  const hasItinerary = review.itinerary && review.itinerary.length > 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Title + Actions */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-white leading-snug">{review.title}</h3>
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

      {/* Meta: rating, dates, mood */}
      <div className="flex flex-wrap items-center gap-3">
        <StarRating rating={review.rating} />
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Calendar size={12} />
          {review.visited_dates.start} ~ {review.visited_dates.end}
        </div>
        {review.mood && (
          <span className="text-sm">
            {moodEmoji} <span className="text-gray-300 text-xs">{review.mood}</span>
          </span>
        )}
      </div>

      {/* Photos */}
      {review.photos.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
          {review.photos.slice(0, 3).map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`photo-${i}`}
              className="w-full h-20 object-cover hover:opacity-90 transition-opacity cursor-pointer"
            />
          ))}
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-gray-300 leading-relaxed bg-white/5 rounded-xl p-3 border border-white/5">
        {review.description}
      </p>

      {/* Highlights */}
      {review.highlights.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
            <Sparkles size={12} className="text-amber-400" />
            하이라이트
          </div>
          <ul className="space-y-1.5">
            {review.highlights.map((h, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                {h}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tips */}
      {review.tips.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
            <Lightbulb size={12} className="text-yellow-400" />
            여행 팁
          </div>
          <ul className="space-y-1.5">
            {review.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-yellow-400 shrink-0 mt-0.5">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Itinerary */}
      {hasItinerary && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">일자별 일정</h4>
          <div className="space-y-2">
            {review.itinerary.map((day) => (
              <div key={day.day} className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-6 rounded-full bg-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center shrink-0">
                    {day.day}
                  </span>
                  <button
                    onMouseEnter={() => onCityEnter?.(day.location)}
                    onMouseLeave={() => onCityLeave?.()}
                    className="flex items-center gap-1 text-sm font-semibold text-white hover:text-amber-300 transition-colors group"
                  >
                    <MapPin size={12} className="text-amber-400/60 group-hover:text-amber-400 transition-colors" />
                    {day.location}
                  </button>
                </div>
                <ul className="space-y-1 pl-8">
                  {day.activities.map((act, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-gray-400">
                      <ChevronRight size={11} className="mt-0.5 shrink-0 text-amber-400" />
                      {act}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expenses */}
      {hasExpenses && review.expense_currency && (
        <div className="border-t border-white/8 pt-5">
          <ExpenseSection expenses={review.expenses} currency={review.expense_currency} />
        </div>
      )}

      <p className="text-xs text-gray-600">작성일 {review.created_at}</p>
    </div>
  );
}
