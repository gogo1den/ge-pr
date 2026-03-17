import type { TravelPlan, TravelReview } from '../types';
import { INITIAL_PLANS } from '../data/plansData';
import { INITIAL_REVIEWS } from '../data/reviewsData';

const PLANS_KEY = 'travel_plans';
const REVIEWS_KEY = 'travel_reviews';

function initStorage() {
  if (!localStorage.getItem(PLANS_KEY)) {
    localStorage.setItem(PLANS_KEY, JSON.stringify(INITIAL_PLANS));
  }
  if (!localStorage.getItem(REVIEWS_KEY)) {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(INITIAL_REVIEWS));
  }
}

function getPlans(): TravelPlan[] {
  initStorage();
  return JSON.parse(localStorage.getItem(PLANS_KEY)!);
}

function getReviews(): TravelReview[] {
  initStorage();
  return JSON.parse(localStorage.getItem(REVIEWS_KEY)!);
}

function savePlans(plans: TravelPlan[]) {
  localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
}

function saveReviews(reviews: TravelReview[]) {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

const delay = () => Promise.resolve();

export const plansApi = {
  getAll: async (): Promise<TravelPlan[]> => {
    await delay();
    return getPlans();
  },

  getByCountry: async (code: string): Promise<TravelPlan[]> => {
    await delay();
    return getPlans().filter(p => p.country_code === code);
  },

  create: async (data: Omit<TravelPlan, 'id' | 'created_at'>): Promise<TravelPlan> => {
    await delay();
    const plan: TravelPlan = { ...data, id: generateId('plan'), created_at: today() };
    const plans = getPlans();
    plans.push(plan);
    savePlans(plans);
    return plan;
  },

  update: async (id: string, data: Omit<TravelPlan, 'id' | 'created_at'>): Promise<TravelPlan> => {
    await delay();
    const plans = getPlans();
    const idx = plans.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Plan not found');
    plans[idx] = { ...plans[idx], ...data };
    savePlans(plans);
    return plans[idx];
  },

  delete: async (id: string): Promise<void> => {
    await delay();
    savePlans(getPlans().filter(p => p.id !== id));
  },
};

export const reviewsApi = {
  getAll: async (): Promise<TravelReview[]> => {
    await delay();
    return getReviews();
  },

  getByCountry: async (code: string): Promise<TravelReview[]> => {
    await delay();
    return getReviews().filter(r => r.country_code === code);
  },

  create: async (data: Omit<TravelReview, 'id' | 'created_at'>): Promise<TravelReview> => {
    await delay();
    const review: TravelReview = { ...data, id: generateId('review'), created_at: today() };
    const reviews = getReviews();
    reviews.push(review);
    saveReviews(reviews);
    return review;
  },

  update: async (id: string, data: Omit<TravelReview, 'id' | 'created_at'>): Promise<TravelReview> => {
    await delay();
    const reviews = getReviews();
    const idx = reviews.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Review not found');
    reviews[idx] = { ...reviews[idx], ...data };
    saveReviews(reviews);
    return reviews[idx];
  },

  delete: async (id: string): Promise<void> => {
    await delay();
    saveReviews(getReviews().filter(r => r.id !== id));
  },
};
