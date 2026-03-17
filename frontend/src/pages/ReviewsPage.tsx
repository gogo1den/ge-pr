import { useState } from 'react';
import { BookOpen, Star, Calendar, Trash2, ChevronDown, ChevronUp, Sparkles, Lightbulb } from 'lucide-react';
import { useStore } from '../store/useStore';
import { reviewsApi } from '../api/client';
import type { TravelReview } from '../types';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

const MOOD_EMOJI: Record<string, string> = {
  '설렘': '✨', '낭만': '💕', '경이로움': '🌟', '자유로움': '🦋',
  '열정': '🔥', '차분함': '☕', '평화로움': '🌸', '황홀함': '💫',
};

export default function ReviewsPage() {
  const { reviews, deleteReview } = useStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('이 여행 후기를 삭제할까요?')) return;
    await reviewsApi.delete(id);
    deleteReview(id);
  };

  // Stats
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const moodCounts = reviews.reduce<Record<string, number>>((acc, r) => {
    if (r.mood) acc[r.mood] = (acc[r.mood] ?? 0) + 1;
    return acc;
  }, {});
  const radarData = Object.entries(moodCounts).map(([mood, count]) => ({ mood, count }));

  if (reviews.length === 0) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center space-y-3">
          <BookOpen size={48} className="text-amber-400/40 mx-auto" />
          <p className="text-white font-semibold text-lg">아직 여행 후기가 없어요</p>
          <p className="text-gray-500 text-sm">지구본에서 방문한 나라를 클릭해 후기를 남겨보세요!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 overflow-y-auto">
      <div className="max-w-5xl mx-auto px-8 py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <BookOpen size={22} className="text-amber-400" />
          <h1 className="text-2xl font-bold text-white">여행 후기</h1>
          <span className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-sm font-medium">
            {reviews.length}개국
          </span>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <StatCard label="방문한 나라" value={`${new Set(reviews.map(r => r.country_code)).size}개국`} color="amber" />
          <StatCard label="평균 별점" value={`⭐ ${avgRating}`} color="amber" />
          <StatCard label="총 여행 횟수" value={`${reviews.length}회`} color="amber" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Reviews list */}
          <div className="lg:col-span-2 space-y-4">
            {reviews.map(review => (
              <ReviewCard
                key={review.id}
                review={review}
                expanded={expandedId === review.id}
                onToggle={() => setExpandedId(expandedId === review.id ? null : review.id)}
                onDelete={() => handleDelete(review.id)}
              />
            ))}
          </div>

          {/* Mood chart */}
          {radarData.length > 2 && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">여행 감정 분포</h3>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="mood" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                  <Radar dataKey="count" stroke="#FBBF24" fill="#FBBF24" fillOpacity={0.3} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                    labelStyle={{ color: 'white' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold ${color === 'amber' ? 'text-amber-300' : 'text-blue-300'}`}>{value}</p>
    </div>
  );
}

function ReviewCard({ review, expanded, onToggle, onDelete }: {
  review: TravelReview;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const moodEmoji = review.mood ? (MOOD_EMOJI[review.mood] ?? '') : '';

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-amber-500/30 transition-colors">
      <div className="p-5 cursor-pointer" onClick={onToggle}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-full">
                {review.country_name}
              </span>
              {review.mood && <span className="text-sm">{moodEmoji}</span>}
            </div>
            <h3 className="text-white font-semibold truncate">{review.title}</h3>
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

        <div className="flex flex-wrap items-center gap-4 mt-3">
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={13} className={i <= Math.round(review.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'} />
            ))}
            <span className="text-xs text-amber-400 ml-1 font-semibold">{review.rating.toFixed(1)}</span>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <Calendar size={12} />
            {review.visited_dates.start} ~ {review.visited_dates.end}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/10 px-5 py-4 bg-white/3 space-y-4">
          {/* Photos */}
          {review.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
              {review.photos.slice(0, 3).map((url, i) => (
                <img key={i} src={url} alt="" className="w-full h-20 object-cover" />
              ))}
            </div>
          )}

          <p className="text-sm text-gray-300 leading-relaxed">{review.description}</p>

          {review.highlights.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                <Sparkles size={11} className="text-amber-400" /> 하이라이트
              </div>
              <div className="flex flex-wrap gap-2">
                {review.highlights.map((h, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 bg-amber-500/15 text-amber-300 rounded-full border border-amber-500/25">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {review.tips.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                <Lightbulb size={11} className="text-yellow-400" /> 여행 팁
              </div>
              <ul className="space-y-1">
                {review.tips.map((tip, i) => (
                  <li key={i} className="text-xs text-gray-400 flex items-start gap-1.5">
                    <span className="text-yellow-400 shrink-0">•</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
