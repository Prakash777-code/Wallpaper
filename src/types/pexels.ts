export class GetWallpaperResponse {
  wallpapers!: Wallpapers[];
  totalResults!: number;
}

export interface Wallpapers {
  wallpaperId: number;
  imageUrl: string;
  photographer: string;
}
