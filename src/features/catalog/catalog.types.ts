export interface CatalogProduct {
  _id: string;
  name: string;
  shortDescription: string;
  category: string;
  thumbnailUrl: string;
  sellerName: string;
  price: number;
  discountPrice?: number;
  ratingAverage: number;
  fileType: string;
}

export interface CatalogResponse {
  items: CatalogProduct[];
  pagination: { total: number; page: number; totalPages: number; pageSize: number };
}

