/// <reference types="vite/client" />

interface Window {
  __CHOCODEW_SEARCH_CATALOG__?: Array<{
    name: string;
    price: string;
    image: string;
    categoryId: string;
    categoryName: string;
    aliases: string[];
  }>;
}
