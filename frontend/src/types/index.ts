export interface DateRange {
  start: string;
  end: string;
}

export interface ItineraryDay {
  day: number;
  location: string;
  activities: string[];
}

export interface TravelPlan {
  id: string;
  country_code: string;
  country_name: string;
  region?: string;
  title: string;
  planned_dates: DateRange;
  budget?: number;
  budget_currency: string;
  places: string[];
  itinerary: ItineraryDay[];
  notes?: string;
  created_at: string;
}

export interface TravelReview {
  id: string;
  country_code: string;
  country_name: string;
  region?: string;
  title: string;
  visited_dates: DateRange;
  rating: number;
  photos: string[];
  description: string;
  highlights: string[];
  tips: string[];
  mood?: string;
  expenses: DailyExpense[];
  expense_currency?: string;
  itinerary: ItineraryDay[];
  created_at: string;
}

export interface ExpenseItem {
  description: string;
  amount: number;
}

export interface DailyExpense {
  date: string;
  items: ExpenseItem[];
}

export type FormType = 'plan' | 'review';
export type FormMode = 'create' | 'edit';
export type ActiveTab = 'plan' | 'review';
