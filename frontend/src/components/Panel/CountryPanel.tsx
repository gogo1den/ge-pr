import { useEffect, useState } from 'react';
import { X, MapPin, Map, BookOpen, Plus, ChevronRight, ChevronLeft, Star, Calendar, Wallet } from 'lucide-react';
import { useStore } from '../../store/useStore';
import PlanDetail from './PlanDetail';
import ReviewDetail from './ReviewDetail';
import PlanForm from './PlanForm';
import ReviewForm from './ReviewForm';
import { plansApi, reviewsApi } from '../../api/client';
import type { TravelPlan, TravelReview } from '../../types';
import clsx from 'clsx';

const CURRENCY_SYMBOLS: Record<string, string> = {
  KRW: '₩', JPY: '¥', USD: '$', EUR: '€', GBP: '£',
  THB: '฿', VND: '₫', AUD: 'A$', NZD: 'NZ$',
};

export default function CountryPanel() {
  const {
    isPanelOpen, selectedCountryCode, selectedCountryName,
    activeTab, setActiveTab,
    closePanel, plans, reviews,
    isFormOpen, formType, formMode, editingId,
    openForm, closeForm,
    deletePlan, deleteReview,
  } = useStore();

  // Which specific trip is being viewed (null = show list)
  const [detailId, setDetailId] = useState<string | null>(null);

  const countryPlans = plans.filter(p => p.country_code === selectedCountryCode);
  const countryReviews = reviews.filter(r => r.country_code === selectedCountryCode);
  const currentItems = activeTab === 'plan' ? countryPlans : countryReviews;

  // Reset to list when country or tab changes
  useEffect(() => {
    setDetailId(null);
    closeForm();
  }, [selectedCountryCode, activeTab]);

  // Auto-navigate to detail if only 1 item
  useEffect(() => {
    if (!isFormOpen && currentItems.length === 1) {
      setDetailId(currentItems[0].id);
    } else if (!isFormOpen && currentItems.length !== 1) {
      setDetailId(null);
    }
  }, [selectedCountryCode, activeTab, currentItems.length, isFormOpen]);

  // Derived view state
  const inDetailView = !isFormOpen && detailId !== null;
  const inListView = !isFormOpen && detailId === null && currentItems.length > 0;
  const inEmptyView = !isFormOpen && currentItems.length === 0;
  const hasMultiple = currentItems.length > 1;

  const viewingPlan = activeTab === 'plan' ? countryPlans.find(p => p.id === detailId) : undefined;
  const viewingReview = activeTab === 'review' ? countryReviews.find(r => r.id === detailId) : undefined;
  const editingPlan = editingId ? countryPlans.find(p => p.id === editingId) : undefined;
  const editingReview = editingId ? countryReviews.find(r => r.id === editingId) : undefined;

  const handleDeletePlan = async (id: string) => {
    if (!confirm('이 여행 계획을 삭제할까요?')) return;
    await plansApi.delete(id);
    deletePlan(id);
    setDetailId(null);
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm('이 여행 후기를 삭제할까요?')) return;
    await reviewsApi.delete(id);
    deleteReview(id);
    setDetailId(null);
  };

  return (
    <>
      {isPanelOpen && (
        <div className="fixed inset-0 z-40 bg-black/20" onClick={closePanel} />
      )}

      <div className={clsx(
        'fixed right-0 top-16 h-[calc(100vh-4rem)] w-[400px] z-50',
        'bg-gray-900/95 backdrop-blur-2xl border-l border-white/10',
        'transform transition-transform duration-300 ease-out flex flex-col',
        isPanelOpen ? 'translate-x-0' : 'translate-x-full'
      )}>
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            {/* Back button when in detail and there are multiple items */}
            {inDetailView && hasMultiple && !isFormOpen && (
              <button
                onClick={() => { setDetailId(null); closeForm(); }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors mr-0.5"
              >
                <ChevronLeft size={16} />
              </button>
            )}
            <MapPin size={15} className="text-gray-400 shrink-0" />
            <div>
              <span className="font-bold text-white text-sm">{selectedCountryName}</span>
              {inDetailView && hasMultiple && (
                <span className="text-xs text-gray-500 ml-2">
                  {(viewingPlan ?? viewingReview)?.region ?? ''}
                </span>
              )}
            </div>
          </div>
          <button onClick={closePanel} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* ── Tabs ── */}
        <div className="flex border-b border-white/10 shrink-0">
          <TabBtn
            active={activeTab === 'plan'}
            onClick={() => { setActiveTab('plan'); closeForm(); }}
            icon={<Map size={13} />}
            label="여행 계획"
            count={countryPlans.length}
            color="blue"
          />
          <TabBtn
            active={activeTab === 'review'}
            onClick={() => { setActiveTab('review'); closeForm(); }}
            icon={<BookOpen size={13} />}
            label="여행 후기"
            count={countryReviews.length}
            color="amber"
          />
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto p-5">

          {/* FORM */}
          {isFormOpen && (
            activeTab === 'plan' ? (
              <PlanForm
                countryCode={selectedCountryCode!}
                countryName={selectedCountryName!}
                existing={formMode === 'edit' ? editingPlan : undefined}
                onClose={closeForm}
              />
            ) : (
              <ReviewForm
                countryCode={selectedCountryCode!}
                countryName={selectedCountryName!}
                existing={formMode === 'edit' ? editingReview : undefined}
                onClose={closeForm}
              />
            )
          )}

          {/* DETAIL VIEW */}
          {inDetailView && (
            activeTab === 'plan' && viewingPlan ? (
              <PlanDetail
                plan={viewingPlan}
                onEdit={() => openForm('plan', 'edit', viewingPlan.id)}
                onDelete={() => handleDeletePlan(viewingPlan.id)}
              />
            ) : activeTab === 'review' && viewingReview ? (
              <ReviewDetail
                review={viewingReview}
                onEdit={() => openForm('review', 'edit', viewingReview.id)}
                onDelete={() => handleDeleteReview(viewingReview.id)}
              />
            ) : null
          )}

          {/* LIST VIEW — multiple trips */}
          {inListView && (
            <div className="space-y-3 animate-fade-in">
              <p className="text-xs text-gray-500 mb-4">
                {activeTab === 'plan' ? '여행 계획' : '여행 후기'} {currentItems.length}개 · 지역을 선택하세요
              </p>
              {activeTab === 'plan'
                ? countryPlans.map(plan => (
                  <PlanListCard
                    key={plan.id}
                    plan={plan}
                    onClick={() => setDetailId(plan.id)}
                  />
                ))
                : countryReviews.map(review => (
                  <ReviewListCard
                    key={review.id}
                    review={review}
                    onClick={() => setDetailId(review.id)}
                  />
                ))
              }
              <AddButton
                color={activeTab === 'plan' ? 'blue' : 'amber'}
                label={activeTab === 'plan' ? '새 계획 추가' : '새 후기 추가'}
                onClick={() => openForm(activeTab, 'create')}
              />
            </div>
          )}

          {/* EMPTY VIEW */}
          {inEmptyView && (
            <EmptyState
              icon={activeTab === 'plan'
                ? <Map size={36} className="text-blue-400/40" />
                : <BookOpen size={36} className="text-amber-400/40" />
              }
              title={activeTab === 'plan' ? '아직 여행 계획이 없어요' : '아직 여행 후기가 없어요'}
              description={
                activeTab === 'plan'
                  ? `${selectedCountryName}으로의 여행을 계획해 보세요!`
                  : `${selectedCountryName} 여행의 소중한 기억을 기록해 보세요!`
              }
              buttonLabel={activeTab === 'plan' ? '여행 계획 세우기' : '여행 후기 작성'}
              buttonColor={activeTab === 'plan' ? 'blue' : 'amber'}
              onClick={() => openForm(activeTab, 'create')}
            />
          )}
        </div>

        {/* ── Footer: add button in detail view ── */}
        {inDetailView && !isFormOpen && (
          <div className="px-5 py-3 border-t border-white/10 shrink-0">
            <button
              onClick={() => openForm(activeTab, 'create')}
              className={clsx(
                'w-full py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2',
                activeTab === 'plan'
                  ? 'border border-dashed border-blue-500/40 text-blue-400 hover:bg-blue-500/10'
                  : 'border border-dashed border-amber-500/40 text-amber-400 hover:bg-amber-500/10'
              )}
            >
              <Plus size={14} />
              {activeTab === 'plan' ? '이 나라 다른 지역 계획 추가' : '이 나라 다른 지역 후기 추가'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

// ── Sub-components ──

function PlanListCard({ plan, onClick }: { plan: TravelPlan; onClick: () => void }) {
  const sym = CURRENCY_SYMBOLS[plan.budget_currency] ?? plan.budget_currency;
  return (
    <button
      onClick={onClick}
      className="w-full p-4 bg-white/5 rounded-xl border border-white/5 hover:border-blue-500/30 hover:bg-white/8 transition-all text-left group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {plan.region ?? plan.title}
          </p>
          {plan.region && (
            <p className="text-xs text-gray-500 truncate mt-0.5">{plan.title}</p>
          )}
          <div className="flex flex-wrap gap-3 mt-2">
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Calendar size={11} />
              {plan.planned_dates.start} ~ {plan.planned_dates.end}
            </span>
            {plan.budget && (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Wallet size={11} />
                {sym}{plan.budget.toLocaleString()}
              </span>
            )}
          </div>
          {plan.places.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {plan.places.slice(0, 3).map((p, i) => (
                <span key={i} className="text-xs px-2 py-0.5 bg-blue-500/15 text-blue-300 rounded-full border border-blue-500/20">
                  {p}
                </span>
              ))}
              {plan.places.length > 3 && (
                <span className="text-xs text-gray-500">+{plan.places.length - 3}</span>
              )}
            </div>
          )}
        </div>
        <ChevronRight size={16} className="text-gray-600 group-hover:text-blue-400 transition-colors shrink-0 mt-0.5" />
      </div>
    </button>
  );
}

function ReviewListCard({ review, onClick }: { review: TravelReview; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full p-4 bg-white/5 rounded-xl border border-white/5 hover:border-amber-500/30 hover:bg-white/8 transition-all text-left group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">
            {review.region ?? review.title}
          </p>
          {review.region && (
            <p className="text-xs text-gray-500 truncate mt-0.5">{review.title}</p>
          )}
          <div className="flex flex-wrap gap-3 mt-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} size={11} className={i <= Math.round(review.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'} />
              ))}
              <span className="text-xs text-amber-400 ml-0.5 font-semibold">{review.rating.toFixed(1)}</span>
            </div>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Calendar size={11} />
              {review.visited_dates.start} ~ {review.visited_dates.end}
            </span>
          </div>
          {review.mood && (
            <span className="inline-block mt-1.5 text-xs px-2 py-0.5 bg-amber-500/15 text-amber-300 rounded-full border border-amber-500/20">
              {review.mood}
            </span>
          )}
        </div>
        <ChevronRight size={16} className="text-gray-600 group-hover:text-amber-400 transition-colors shrink-0 mt-0.5" />
      </div>
    </button>
  );
}

function TabBtn({ active, onClick, icon, label, count, color }: {
  active: boolean; onClick: () => void; icon: React.ReactNode;
  label: string; count: number; color: 'blue' | 'amber';
}) {
  const activeColor = color === 'blue' ? 'text-blue-400 border-blue-400' : 'text-amber-400 border-amber-400';
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors',
        active ? activeColor : 'text-gray-500 border-transparent hover:text-gray-300'
      )}
    >
      {icon}
      {label}
      {count > 0 && (
        <span className={clsx(
          'text-xs px-1.5 py-0.5 rounded-full',
          active
            ? color === 'blue' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
            : 'bg-white/10 text-gray-400'
        )}>
          {count}
        </span>
      )}
    </button>
  );
}

function AddButton({ color, label, onClick }: { color: 'blue' | 'amber'; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full py-2.5 rounded-xl border border-dashed text-sm flex items-center justify-center gap-2 transition-colors',
        color === 'blue'
          ? 'border-blue-500/40 text-blue-400 hover:bg-blue-500/10'
          : 'border-amber-500/40 text-amber-400 hover:bg-amber-500/10'
      )}
    >
      <Plus size={14} /> {label}
    </button>
  );
}

function EmptyState({ icon, title, description, buttonLabel, buttonColor, onClick }: {
  icon: React.ReactNode; title: string; description: string;
  buttonLabel: string; buttonColor: 'blue' | 'amber'; onClick: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center space-y-4">
      {icon}
      <div>
        <p className="text-white font-semibold">{title}</p>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>
      <button
        onClick={onClick}
        className={clsx(
          'flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors',
          buttonColor === 'blue' ? 'bg-blue-500 hover:bg-blue-400 text-white' : 'bg-amber-500 hover:bg-amber-400 text-white'
        )}
      >
        <Plus size={15} /> {buttonLabel}
      </button>
    </div>
  );
}
