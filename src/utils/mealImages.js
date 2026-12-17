const CATEGORY_IMAGES = {
  Meals:
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
  Bakery:
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
  "Grocery Boxes":
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
};

const DEFAULT_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80";

export function getMealImageSrc(item) {
  const raw = (item?.image_url || "").trim();
  if (raw && raw !== "/style1.png") {
    return raw;
  }
  return CATEGORY_IMAGES[item?.food_category] || DEFAULT_FOOD_IMAGE;
}

export function handleMealImageError(e, category) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "1";
  img.src = CATEGORY_IMAGES[category] || DEFAULT_FOOD_IMAGE;
}
