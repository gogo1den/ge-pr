import { useState, useEffect } from 'react';
import { Map, BookOpen, Plus, ChevronLeft, ChevronRight, Star, Calendar, Wallet, MapPin, ChevronUp } from 'lucide-react';
import clsx from 'clsx';
import { useStore } from '../../store/useStore';
import { flagEmoji, COUNTRY_COORDS, CITY_COORDS } from '../../constants/countries';
import PlanDetail from '../Panel/PlanDetail';
import ReviewDetail from '../Panel/ReviewDetail';
import PlanForm from '../Panel/PlanForm';
import ReviewForm from '../Panel/ReviewForm';
import { plansApi, reviewsApi } from '../../api/client';
import type { TravelPlan, TravelReview, ActiveTab } from '../../types';

type ViewMode =
  | { kind: 'list' }
  | { kind: 'country'; code: string; name: string }
  | { kind: 'detail'; code: string; name: string; itemId: string }
  | { kind: 'form'; code: string; name: string; itemId?: string };

const CURRENCY_SYMBOLS: Record<string, string> = {
  KRW: '₩', JPY: '¥', USD: '$', EUR: '€', GBP: '£',
  THB: '฿', VND: '₫', AUD: 'A$', NZD: 'NZ$',
};

export default function RightPanel() {
  const {
    plans, reviews,
    selectedCountryCode, selectedCountryName,
    activeTab, setActiveTab,
    isFormOpen, formMode, editingId,
    openForm, closeForm,
    deletePlan, deleteReview,
    setSidebarHoverCode,
    setGlobeFocusCoords,
    clearSelectedCountry,
  } = useStore();

  const [view, setView] = useState<ViewMode>({ kind: 'list' });
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // When globe click changes selectedCountryCode → navigate to country view
  useEffect(() => {
    if (selectedCountryCode && selectedCountryName) {
      setView({ kind: 'country', code: selectedCountryCode, name: selectedCountryName });
      if (isMobile) setSheetOpen(true);
    }
  }, [selectedCountryCode, selectedCountryName, isMobile]);

  const goList = () => {
    setView({ kind: 'list' });
    clearSelectedCountry();
    closeForm();
    setSidebarHoverCode(null);
    setGlobeFocusCoords(null);
  };

  const goCountry = (code: string, name: string) => {
    setView({ kind: 'country', code, name });
  };

  const goDetail = (code: string, name: string, itemId: string) => {
    setView({ kind: 'detail', code, name, itemId });
  };

  const goForm = (code: string, name: string, type: ActiveTab, mode: 'create' | 'edit', id?: string) => {
    setActiveTab(type);
    openForm(type, mode, id);
    setView({ kind: 'form', code, name, itemId: id });
  };

  const handleDeletePlan = async (id: string, code: string, name: string) => {
    if (!confirm('이 여행 계획을 삭제할까요?')) return;
    await plansApi.delete(id);
    deletePlan(id);
    setView({ kind: 'country', code, name });
  };

  const handleDeleteReview = async (id: string, code: string, name: string) => {
    if (!confirm('이 여행 후기를 삭제할까요?')) return;
    await reviewsApi.delete(id);
    deleteReview(id);
    setView({ kind: 'country', code, name });
  };

  // Hover helpers
  const onCountryEnter = (code: string) => {
    setSidebarHoverCode(code);
    const c = COUNTRY_COORDS[code];
    if (c) setGlobeFocusCoords({ lat: c.lat, lng: c.lng, altitude: 2.2 });
  };

  const onCityEnter = (cityName: string, countryCode: string) => {
    setSidebarHoverCode(countryCode);
    const city = CITY_COORDS[cityName];
    if (city) {
      setGlobeFocusCoords({ lat: city.lat, lng: city.lng, altitude: 1.2 });
    } else {
      const c = COUNTRY_COORDS[countryCode];
      if (c) setGlobeFocusCoords({ lat: c.lat, lng: c.lng, altitude: 2.2 });
    }
  };

  const onHoverLeave = () => {
    setSidebarHoverCode(null);
    setGlobeFocusCoords(null);
  };

  // Group by country
  const plansByCountry = plans.reduce<Record<string, { name: string; items: TravelPlan[] }>>((acc, p) => {
    if (!acc[p.country_code]) acc[p.country_code] = { name: p.country_name, items: [] };
    acc[p.country_code].items.push(p);
    return acc;
  }, {});

  const reviewsByCountry = reviews.reduce<Record<string, { name: string; items: TravelReview[] }>>((acc, r) => {
    if (!acc[r.country_code]) acc[r.country_code] = { name: r.country_name, items: [] };
    acc[r.country_code].items.push(r);
    return acc;
  }, {});

  const totalVisited = Object.keys(reviewsByCountry).length;
  const totalPlanned = Object.keys(plansByCountry).length;

  // ── Header ──
  const renderHeader = () => {
    const showBack = view.kind !== 'list';
    let title = '내 여행 기록';
    if (view.kind !== 'list') title = `${flagEmoji((view as any).code)} ${(view as any).name}`;

    return (
      <div className="flex items-center gap-2 px-5 py-4 border-b border-white/10 shrink-0">
        {showBack && (
          <button
            onClick={view.kind === 'country' ? goList : () => goCountry((view as any).code, (view as any).name)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <ChevronLeft size={16} />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-white truncate">{title}</h2>
          {view.kind === 'list' && (
            <p className="text-xs text-gray-500 mt-0.5">방문 {totalVisited}개국 · 계획 {totalPlanned}개국</p>
          )}
        </div>
      </div>
    );
  };

  // ── Tabs ──
  const renderTabs = (code?: string) => {
    const planCount = code ? plans.filter(p => p.country_code === code).length : Object.keys(plansByCountry).length;
    const reviewCount = code ? reviews.filter(r => r.country_code === code).length : Object.keys(reviewsByCountry).length;
    return (
      <div className="flex border-b border-white/10 shrink-0">
        <TabBtn active={activeTab === 'plan'} onClick={() => setActiveTab('plan')}
          icon={<Map size={13} />} label="여행 계획" count={planCount} color="blue" />
        <TabBtn active={activeTab === 'review'} onClick={() => setActiveTab('review')}
          icon={<BookOpen size={13} />} label="여행 후기" count={reviewCount} color="amber" />
      </div>
    );
  };

  // ── List view ──
  const renderList = () => {
    const grouped = activeTab === 'plan' ? plansByCountry : reviewsByCountry;
    const codes = Object.keys(grouped);

    if (codes.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-center space-y-3 px-4">
          {activeTab === 'plan'
            ? <Map size={36} className="text-blue-400/30" />
            : <BookOpen size={36} className="text-amber-400/30" />}
          <p className="text-sm text-gray-500">지구본에서 나라를 클릭해<br />여행을 기록해 보세요!</p>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {codes.map(code => {
          const { name, items } = grouped[code];
          // Collect unique cities from itineraries
          const cities = Array.from(new Set(
            items.flatMap(item => {
              const it = (item as TravelPlan | TravelReview);
              return (it as any).itinerary?.map((d: any) => d.location) ?? [];
            })
          ));

          return (
            <div key={code}>
              {/* Country header */}
              <button
                className="w-full flex items-center gap-2 px-1 py-1.5 hover:bg-white/5 rounded-lg transition-colors group"
                onClick={() => goCountry(code, name)}
                onMouseEnter={() => onCountryEnter(code)}
                onMouseLeave={onHoverLeave}
              >
                <span className="text-xl">{flagEmoji(code)}</span>
                <span className="text-sm font-semibold text-white flex-1 text-left">{name}</span>
                <span className={clsx('text-xs px-2 py-0.5 rounded-full',
                  activeTab === 'plan' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                )}>{items.length}</span>
                <ChevronRight size={14} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
              </button>

              {/* City chips */}
              {cities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5 pl-1">
                  {cities.map(city => (
                    <button
                      key={city}
                      onMouseEnter={() => onCityEnter(city, code)}
                      onMouseLeave={onHoverLeave}
                      onClick={() => goCountry(code, name)}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-white/5 border border-white/8 text-gray-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all"
                    >
                      <MapPin size={9} className="shrink-0" />
                      {city}
                    </button>
                  ))}
                </div>
              )}

              {/* Trip cards preview */}
              <div className="space-y-1.5 mt-2">
                {items.slice(0, 2).map(item => (
                  <MiniCard
                    key={item.id}
                    item={item}
                    type={activeTab}
                    onClick={() => goDetail(code, name, item.id)}
                    onMouseEnter={() => onCountryEnter(code)}
                    onMouseLeave={onHoverLeave}
                  />
                ))}
                {items.length > 2 && (
                  <button onClick={() => goCountry(code, name)}
                    onMouseEnter={() => onCountryEnter(code)} onMouseLeave={onHoverLeave}
                    className="text-xs text-gray-500 hover:text-gray-300 pl-2 transition-colors">
                    +{items.length - 2}개 더 보기
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // ── Country view ──
  const renderCountry = (code: string, name: string) => {
    const items = activeTab === 'plan'
      ? plans.filter(p => p.country_code === code)
      : reviews.filter(r => r.country_code === code);

    return (
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center space-y-3">
            {activeTab === 'plan' ? <Map size={32} className="text-blue-400/30" /> : <BookOpen size={32} className="text-amber-400/30" />}
            <p className="text-sm text-gray-500">{activeTab === 'plan' ? '아직 여행 계획이 없어요' : '아직 여행 후기가 없어요'}</p>
            <button onClick={() => goForm(code, name, activeTab, 'create')}
              className={clsx('flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors',
                activeTab === 'plan' ? 'bg-blue-500 hover:bg-blue-400 text-white' : 'bg-amber-500 hover:bg-amber-400 text-white'
              )}>
              <Plus size={14} />
              {activeTab === 'plan' ? '여행 계획 세우기' : '여행 후기 작성'}
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'plan'
              ? (items as TravelPlan[]).map(plan => (
                <PlanCard key={plan.id} plan={plan}
                  onClick={() => goDetail(code, name, plan.id)}
                  onCityEnter={(city) => onCityEnter(city, code)}
                  onCityLeave={onHoverLeave}
                />
              ))
              : (items as TravelReview[]).map(review => (
                <ReviewCard key={review.id} review={review}
                  onClick={() => goDetail(code, name, review.id)}
                  onCityEnter={(city) => onCityEnter(city, code)}
                  onCityLeave={onHoverLeave}
                />
              ))
            }
            <button onClick={() => goForm(code, name, activeTab, 'create')}
              className={clsx('w-full py-2.5 rounded-xl border border-dashed text-sm flex items-center justify-center gap-2 transition-colors mt-2',
                activeTab === 'plan' ? 'border-blue-500/40 text-blue-400 hover:bg-blue-500/10' : 'border-amber-500/40 text-amber-400 hover:bg-amber-500/10'
              )}>
              <Plus size={14} />
              {activeTab === 'plan' ? '새 계획 추가' : '새 후기 추가'}
            </button>
          </>
        )}
      </div>
    );
  };

  // ── Detail view ──
  const renderDetail = (code: string, name: string, itemId: string) => {
    if (activeTab === 'plan') {
      const plan = plans.find(p => p.id === itemId);
      if (!plan) return null;
      return (
        <PlanDetail plan={plan}
          onEdit={() => goForm(code, name, 'plan', 'edit', itemId)}
          onDelete={() => handleDeletePlan(itemId, code, name)}
          onCityEnter={(city) => onCityEnter(city, code)}
          onCityLeave={onHoverLeave}
        />
      );
    } else {
      const review = reviews.find(r => r.id === itemId);
      if (!review) return null;
      return (
        <ReviewDetail review={review}
          onEdit={() => goForm(code, name, 'review', 'edit', itemId)}
          onDelete={() => handleDeleteReview(itemId, code, name)}
          onCityEnter={(city) => onCityEnter(city, code)}
          onCityLeave={onHoverLeave}
        />
      );
    }
  };

  // ── Form view ──
  const renderForm = (code: string, name: string) => {
    const editingPlan = editingId ? plans.find(p => p.id === editingId) : undefined;
    const editingReview = editingId ? reviews.find(r => r.id === editingId) : undefined;
    const close = () => { closeForm(); setView({ kind: 'country', code, name }); };
    if (activeTab === 'plan') {
      return <PlanForm countryCode={code} countryName={name} existing={formMode === 'edit' ? editingPlan : undefined} onClose={close} />;
    } else {
      return <ReviewForm countryCode={code} countryName={name} existing={formMode === 'edit' ? editingReview : undefined} onClose={close} />;
    }
  };

  const panelContent = (
    <>
      {renderHeader()}
      {(view.kind === 'list' || view.kind === 'country') && renderTabs(view.kind === 'country' ? view.code : undefined)}
      <div className="flex-1 overflow-y-auto p-5">
        {view.kind === 'list' && renderList()}
        {view.kind === 'country' && renderCountry(view.code, view.name)}
        {view.kind === 'detail' && renderDetail(view.code, view.name, view.itemId)}
        {view.kind === 'form' && renderForm(view.code, view.name)}
      </div>
    </>
  );

  // ── Mobile: bottom sheet ──
  if (isMobile) {
    const sheetTitle = view.kind === 'list' ? '내 여행 기록' : (view as any).name;
    const sheetFlag = view.kind !== 'list' ? flagEmoji((view as any).code) : null;
    return (
      <div
        className="fixed bottom-0 left-0 right-0 z-50 flex flex-col bg-gray-900/98 backdrop-blur-2xl border-t border-white/10 transition-transform duration-300 ease-out"
        style={{ height: '87vh', transform: sheetOpen ? 'translateY(0)' : 'translateY(calc(87vh - 64px))' }}
      >
        {/* Drag handle */}
        <button
          onClick={() => setSheetOpen(o => !o)}
          className="shrink-0 h-16 w-full flex flex-col items-center justify-center gap-2 px-5"
        >
          <div className="w-10 h-1 rounded-full bg-gray-600" />
          <div className="flex items-center gap-2 w-full">
            {sheetFlag && <span className="text-base leading-none">{sheetFlag}</span>}
            <span className="text-sm font-bold text-white flex-1 text-left truncate">{sheetTitle}</span>
            {view.kind === 'list' && (
              <span className="text-xs text-gray-500 shrink-0">방문 {totalVisited}개국 · 계획 {totalPlanned}개국</span>
            )}
            <ChevronUp
              size={16}
              className={`text-gray-400 shrink-0 transition-transform duration-300 ${sheetOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </button>
        {panelContent}
      </div>
    );
  }

  // ── Desktop: fixed right sidebar ──
  return (
    <div className="w-[420px] shrink-0 h-screen bg-gray-900/95 backdrop-blur-2xl border-l border-white/10 flex flex-col">
      {panelContent}
    </div>
  );
}

// ── Sub-components ──

function MiniCard({ item, type, onClick, onMouseEnter, onMouseLeave }: {
  item: TravelPlan | TravelReview; type: ActiveTab;
  onClick: () => void; onMouseEnter: () => void; onMouseLeave: () => void;
}) {
  const isPlan = type === 'plan';
  const review = !isPlan ? item as TravelReview : null;
  const plan = isPlan ? item as TravelPlan : null;

  return (
    <button onClick={onClick} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}
      className={clsx('w-full p-3 rounded-xl border text-left transition-all',
        isPlan ? 'bg-blue-500/5 border-blue-500/10 hover:border-blue-500/30 hover:bg-blue-500/10'
          : 'bg-amber-500/5 border-amber-500/10 hover:border-amber-500/30 hover:bg-amber-500/10'
      )}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-white truncate">{item.region ?? item.title}</p>
        {review && (
          <div className="flex items-center gap-0.5 shrink-0">
            <Star size={10} className="text-amber-400 fill-amber-400" />
            <span className="text-xs text-amber-400">{review.rating.toFixed(1)}</span>
          </div>
        )}
        {plan && (
          <span className="text-xs text-gray-500 shrink-0">{plan.planned_dates.start.slice(0, 7)}</span>
        )}
      </div>
    </button>
  );
}

function ItineraryStrip({ itinerary, countryCode, onCityEnter, onCityLeave }: {
  itinerary: { day: number; location: string; activities: string[] }[];
  countryCode: string;
  onCityEnter: (city: string) => void;
  onCityLeave: () => void;
}) {
  if (!itinerary || itinerary.length === 0) return null;
  const uniqueCities: string[] = [];
  const seen = new Set<string>();
  for (const d of itinerary) {
    if (!seen.has(d.location)) { seen.add(d.location); uniqueCities.push(d.location); }
  }

  return (
    <div className="mt-2.5 pt-2.5 border-t border-white/5">
      <p className="text-xs text-gray-600 mb-1.5 flex items-center gap-1">
        <Calendar size={10} /> 일정
      </p>
      <div className="space-y-1">
        {itinerary.map((d) => (
          <div key={d.day} className="flex items-start gap-2">
            <span className="text-xs text-gray-600 w-8 shrink-0">Day {d.day}</span>
            <button
              onMouseEnter={() => onCityEnter(d.location)}
              onMouseLeave={onCityLeave}
              className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1 text-left group"
            >
              <MapPin size={9} className="shrink-0 text-gray-600 group-hover:text-blue-400 transition-colors" />
              <span className="font-medium">{d.location}</span>
              {d.activities.length > 0 && (
                <span className="text-gray-600 truncate max-w-[160px]"> — {d.activities[0]}</span>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlanCard({ plan, onClick, onCityEnter, onCityLeave }: {
  plan: TravelPlan; onClick: () => void;
  onCityEnter: (city: string) => void; onCityLeave: () => void;
}) {
  const sym = CURRENCY_SYMBOLS[plan.budget_currency] ?? plan.budget_currency;
  return (
    <div className="w-full p-4 bg-white/5 rounded-xl border border-white/5 hover:border-blue-500/20 transition-all">
      <button onClick={onClick} className="w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{plan.region ?? plan.title}</p>
            {plan.region && <p className="text-xs text-gray-500 truncate mt-0.5">{plan.title}</p>}
            <div className="flex flex-wrap gap-3 mt-2">
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Calendar size={11} />{plan.planned_dates.start} ~ {plan.planned_dates.end}
              </span>
              {plan.budget && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Wallet size={11} />{sym}{plan.budget.toLocaleString()}
                </span>
              )}
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-600 shrink-0 mt-0.5" />
        </div>
      </button>
      <ItineraryStrip itinerary={plan.itinerary} countryCode={plan.country_code} onCityEnter={onCityEnter} onCityLeave={onCityLeave} />
    </div>
  );
}

function ReviewCard({ review, onClick, onCityEnter, onCityLeave }: {
  review: TravelReview; onClick: () => void;
  onCityEnter: (city: string) => void; onCityLeave: () => void;
}) {
  return (
    <div className="w-full p-4 bg-white/5 rounded-xl border border-white/5 hover:border-amber-500/20 transition-all">
      <button onClick={onClick} className="w-full text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{review.region ?? review.title}</p>
            {review.region && <p className="text-xs text-gray-500 truncate mt-0.5">{review.title}</p>}
            <div className="flex flex-wrap gap-3 mt-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star key={i} size={11} className={i <= Math.round(review.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'} />
                ))}
                <span className="text-xs text-amber-400 ml-0.5 font-semibold">{review.rating.toFixed(1)}</span>
              </div>
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Calendar size={11} />{review.visited_dates.start} ~ {review.visited_dates.end}
              </span>
            </div>
          </div>
          <ChevronRight size={16} className="text-gray-600 shrink-0 mt-0.5" />
        </div>
      </button>
      <ItineraryStrip itinerary={review.itinerary ?? []} countryCode={review.country_code} onCityEnter={onCityEnter} onCityLeave={onCityLeave} />
    </div>
  );
}

function TabBtn({ active, onClick, icon, label, count, color }: {
  active: boolean; onClick: () => void; icon: React.ReactNode;
  label: string; count: number; color: 'blue' | 'amber';
}) {
  const activeColor = color === 'blue' ? 'text-blue-400 border-blue-400' : 'text-amber-400 border-amber-400';
  return (
    <button onClick={onClick}
      className={clsx('flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium border-b-2 transition-colors',
        active ? activeColor : 'text-gray-500 border-transparent hover:text-gray-300'
      )}>
      {icon}{label}
      {count > 0 && (
        <span className={clsx('text-xs px-1.5 py-0.5 rounded-full',
          active ? (color === 'blue' ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300')
            : 'bg-white/10 text-gray-400'
        )}>{count}</span>
      )}
    </button>
  );
}
