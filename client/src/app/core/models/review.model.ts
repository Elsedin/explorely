export interface Review {
  id: number;
  destinationId: number;
  rating: number;
  comment: string;
  displayName: string;
  createdAtUtc: string;
}

export interface CreateReviewRequest {
  destinationId: number;
  rating: number;
  comment: string;
}

export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  byRegion: { region: string; count: number }[];
}
