export interface Reference {
  name: string;
  type: string;
  download: string;
}

export interface Prompt {
  id: string;
  title: string;
  category: string[];
  tags: string[];
  beforeImage: string;
  afterImage: string;
  prompt: string;
  instructions: string[];
  references: Reference[];
  featured: boolean;
  createdAt: string;
}

export interface CategoriesData {
  categories: string[];
  tags: string[];
}
