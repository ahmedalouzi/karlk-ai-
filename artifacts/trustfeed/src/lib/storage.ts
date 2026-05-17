import { AnalysisResultVerdict } from "@workspace/api-client-react/src/generated/api.schemas";

export interface SavedItem {
  id: number;
  text: string;
  verdict: AnalysisResultVerdict;
  trustScore: number;
  date: string;
  blocked: boolean;
}

const STORAGE_KEY = "trustfeed_items";

export const getSavedItems = (): SavedItem[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const saveItem = (item: Omit<SavedItem, "id" | "date">) => {
  const items = getSavedItems();
  const newItem: SavedItem = {
    ...item,
    id: Date.now(),
    date: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newItem, ...items]));
};

export const deleteItem = (id: number) => {
  const items = getSavedItems();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.filter(i => i.id !== id)));
};

export const clearItems = () => {
  localStorage.removeItem(STORAGE_KEY);
};
