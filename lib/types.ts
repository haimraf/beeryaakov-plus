export type Weekday =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

export type TimeRange = {
  opens: string;
  closes: string;
};

export type BusinessHours = Partial<Record<Weekday, TimeRange[]>>;

export type Category = {
  slug: string;
  label: string;
  description: string;
  emoji: string;
};

export type Business = {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  description: string;
  address: string;
  neighborhood: string;
  phone: string;
  whatsapp: string;
  wazeUrl: string;
  isAccessible: boolean;
  hasDelivery: boolean;
  benefits: string[];
  lastUpdated: string;
  hours: BusinessHours;
};

export type SearchState = {
  query: string;
  selectedCategory: string;
  openNowOnly: boolean;
};
