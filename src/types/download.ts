export class DownloadResponse {
  downloads!: Downloads[];
  totalResults!: number;
}

export class Downloads {
  id!: number;
  imageUrl!: string;
}
