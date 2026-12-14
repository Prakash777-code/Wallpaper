export class DownloadResponse {
  downloads!: GetDownloads[];
  totalResults!: number;
}

export class GetDownloads {
  id!: number;
  imageUrl!: string;
}
