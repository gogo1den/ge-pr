import { create } from 'zustand';
import type { TravelPlan, TravelReview, ActiveTab, FormType, FormMode } from '../types';

interface AppState {
  // Data
  plans: TravelPlan[];
  reviews: TravelReview[];

  // Globe / Panel state
  selectedCountryCode: string | null;
  selectedCountryName: string | null;
  hoveredCountryCode: string | null;
  sidebarHoverCode: string | null;
  globeFocusCoords: { lat: number; lng: number; altitude: number } | null;
  isPanelOpen: boolean;
  activeTab: ActiveTab;

  // Form modal state
  isFormOpen: boolean;
  formType: FormType;
  formMode: FormMode;
  editingId: string | null;

  // Data actions
  setPlans: (plans: TravelPlan[]) => void;
  setReviews: (reviews: TravelReview[]) => void;
  addPlan: (plan: TravelPlan) => void;
  updatePlan: (plan: TravelPlan) => void;
  deletePlan: (id: string) => void;
  addReview: (review: TravelReview) => void;
  updateReview: (review: TravelReview) => void;
  deleteReview: (id: string) => void;

  // UI actions
  selectCountry: (code: string, name: string) => void;
  clearSelectedCountry: () => void;
  hoverCountry: (code: string | null) => void;
  setSidebarHoverCode: (code: string | null) => void;
  setGlobeFocusCoords: (coords: { lat: number; lng: number; altitude: number } | null) => void;
  closePanel: () => void;
  setActiveTab: (tab: ActiveTab) => void;
  openForm: (type: FormType, mode: FormMode, id?: string) => void;
  closeForm: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  plans: [],
  reviews: [],
  selectedCountryCode: null,
  selectedCountryName: null,
  hoveredCountryCode: null,
  sidebarHoverCode: null,
  globeFocusCoords: null,
  isPanelOpen: false,
  activeTab: 'plan',
  isFormOpen: false,
  formType: 'plan',
  formMode: 'create',
  editingId: null,

  setPlans: (plans) => set({ plans }),
  setReviews: (reviews) => set({ reviews }),
  addPlan: (plan) => set((s) => ({ plans: [...s.plans, plan] })),
  updatePlan: (plan) => set((s) => ({ plans: s.plans.map(p => p.id === plan.id ? plan : p) })),
  deletePlan: (id) => set((s) => ({ plans: s.plans.filter(p => p.id !== id) })),
  addReview: (review) => set((s) => ({ reviews: [...s.reviews, review] })),
  updateReview: (review) => set((s) => ({ reviews: s.reviews.map(r => r.id === review.id ? review : r) })),
  deleteReview: (id) => set((s) => ({ reviews: s.reviews.filter(r => r.id !== id) })),

  selectCountry: (code, name) => {
    const { plans, reviews } = get();
    const hasReview = reviews.some(r => r.country_code === code);
    const hasPlan = plans.some(p => p.country_code === code);
    const activeTab: ActiveTab = hasReview ? 'review' : hasPlan ? 'plan' : 'plan';
    set({ selectedCountryCode: code, selectedCountryName: name, isPanelOpen: true, activeTab });
  },

  hoverCountry: (code) => set({ hoveredCountryCode: code }),

  setSidebarHoverCode: (code) => set({ sidebarHoverCode: code }),

  setGlobeFocusCoords: (coords) => set({ globeFocusCoords: coords }),

  clearSelectedCountry: () => set({ selectedCountryCode: null, selectedCountryName: null }),

  closePanel: () => set({
    isPanelOpen: false,
    selectedCountryCode: null,
    selectedCountryName: null,
    isFormOpen: false,
    editingId: null,
  }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  openForm: (type, mode, id) => set({
    isFormOpen: true,
    formType: type,
    formMode: mode,
    editingId: id ?? null,
  }),

  closeForm: () => set({ isFormOpen: false, editingId: null }),
}));
