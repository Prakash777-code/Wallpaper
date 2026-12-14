export class CommunityWallpaperResponse {
  communityWallpapers!: CommunityWallpapers[];
  totalPosts!: number;
}

export interface CommunityWallpapers {
  id: number;
  userId: number;
  imageUrl: string;
  userName: string;
  _count: _Count;
}

export interface _Count {
  likes: number;
}
