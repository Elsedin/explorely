// Single source of truth for regions. The Region type is derived from this array.
export const REGIONS = ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'] as const;

export type Region = (typeof REGIONS)[number];

export interface Destination {
  id: number;
  name: string;
  country: string;
  region: Region;
  categories: string[];
  description: string;
  imageUrl: string;
  /** Photographer / source credit shown under the image. */
  imageCredit: string;
  rating: number;
}
