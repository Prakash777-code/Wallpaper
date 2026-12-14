export class GetFavouritesResponse {
  favourites!: GetFavourites[];
  totalFavourites!: number;
}

export interface GetFavourites {
  id: number;
  userId: number;
  photographer: string;
  wallpaperId: number;
  imageUrl: string;
}
