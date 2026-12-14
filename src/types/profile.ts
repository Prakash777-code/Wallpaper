export interface UserProfileResponse {
  source: string;
  data: UserProfile;
}

export interface UserProfile {
  userId: number;
  name: string;
  plan: string;
  downloads: number;
  email: string;
  memberSince: string;
  totalFavourites: number;
  totalUploads: number;
  prompts: Prompt[];
  uploadedWallpapers: UploadedWallpaper[];
}

export interface UploadedWallpaper {
  id: number;
  imageUrl: string;
  title: string;
}

export interface Prompt {
  prompt: string;
}
