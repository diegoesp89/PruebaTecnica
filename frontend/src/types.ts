export interface Post {
  id: number;
  name: string;
  description: string;
  createdAt: string; // ISO date: JSON has no Date type
}

export interface NewPost {
  name: string;
  description: string;
}
