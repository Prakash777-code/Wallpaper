export class GetReportResponse {
  reports!: ReportsArray[];
  totalReports!: number;
}

export class ReportsArray {
  id!: number;
  user!: User;
  reporterId!: number;
  category!: string;
  description!: string;
  postId!: number;
  post!: Post;
  created_at!: string;
}

export class User {
  name!: string;
}

export class Post {
  imageUrl!: string;
}
