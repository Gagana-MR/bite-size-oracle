export type Food = {
  name: string; emoji: string; category: string;
  serving: string; grams: number; calories: number;
  protein: number; carbs: number; fat: number; fiber: number;
};

export const FOODS: Food[] = [
  { name: "Pizza (cheese)", emoji: "🍕", category: "Fast food", serving: "1 slice", grams: 107, calories: 285, protein: 12, carbs: 36, fat: 10, fiber: 2.5 },
  { name: "Burger", emoji: "🍔", category: "Fast food", serving: "1 burger", grams: 150, calories: 354, protein: 20, carbs: 29, fat: 17, fiber: 1.5 },
  { name: "French fries", emoji: "🍟", category: "Fast food", serving: "Medium portion", grams: 117, calories: 365, protein: 4, carbs: 48, fat: 17, fiber: 4.4 },
  { name: "Steamed rice", emoji: "🍚", category: "Grains", serving: "1 cup", grams: 158, calories: 205, protein: 4.3, carbs: 45, fat: 0.4, fiber: 0.6 },
  { name: "Chapati", emoji: "🫓", category: "Grains", serving: "1 piece", grams: 40, calories: 120, protein: 3.1, carbs: 18, fat: 3.7, fiber: 1.9 },
  { name: "Dal", emoji: "🍲", category: "Indian", serving: "1 bowl", grams: 200, calories: 230, protein: 12, carbs: 32, fat: 6, fiber: 8 },
  { name: "Biryani", emoji: "🍛", category: "Indian", serving: "1 plate", grams: 250, calories: 490, protein: 18, carbs: 60, fat: 19, fiber: 2 },
  { name: "Idli", emoji: "⚪", category: "Indian", serving: "2 pieces", grams: 80, calories: 116, protein: 4, carbs: 24, fat: 0.4, fiber: 1 },
  { name: "Masala dosa", emoji: "🌯", category: "Indian", serving: "1 dosa", grams: 180, calories: 387, protein: 7, carbs: 52, fat: 17, fiber: 4 },
  { name: "Samosa", emoji: "🥟", category: "Snacks", serving: "1 piece", grams: 60, calories: 262, protein: 3.5, carbs: 24, fat: 17, fiber: 2 },
  { name: "Caesar salad", emoji: "🥗", category: "Healthy", serving: "1 bowl", grams: 200, calories: 190, protein: 7, carbs: 10, fat: 14, fiber: 3 },
  { name: "Grilled chicken", emoji: "🍗", category: "Protein", serving: "1 breast", grams: 120, calories: 198, protein: 37, carbs: 0, fat: 4.3, fiber: 0 },
  { name: "Boiled egg", emoji: "🥚", category: "Protein", serving: "1 large", grams: 50, calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0 },
  { name: "Salmon fillet", emoji: "🐟", category: "Protein", serving: "1 fillet", grams: 150, calories: 312, protein: 34, carbs: 0, fat: 19, fiber: 0 },
  { name: "Pasta", emoji: "🍝", category: "Grains", serving: "1 cup cooked", grams: 140, calories: 221, protein: 8, carbs: 43, fat: 1.3, fiber: 2.5 },
  { name: "Sushi roll", emoji: "🍣", category: "Asian", serving: "6 pieces", grams: 150, calories: 255, protein: 9, carbs: 38, fat: 7, fiber: 3 },
  { name: "Apple", emoji: "🍎", category: "Fruit", serving: "1 medium", grams: 182, calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4 },
  { name: "Banana", emoji: "🍌", category: "Fruit", serving: "1 medium", grams: 118, calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1 },
  { name: "Oatmeal", emoji: "🥣", category: "Healthy", serving: "1 cup cooked", grams: 234, calories: 158, protein: 6, carbs: 27, fat: 3.2, fiber: 4 },
  { name: "Chocolate cake", emoji: "🍰", category: "Dessert", serving: "1 slice", grams: 95, calories: 352, protein: 5, carbs: 51, fat: 14, fiber: 2 },
  { name: "Ice cream", emoji: "🍨", category: "Dessert", serving: "1 scoop", grams: 66, calories: 137, protein: 2.3, carbs: 16, fat: 7, fiber: 0.5 },
];

export const CATEGORIES = ["All", ...Array.from(new Set(FOODS.map((f) => f.category)))];

export function suggestionsFor(calories: number | null, consumed: number, goal: number): string[] {
  const tips: string[] = [];
  const left = goal - consumed;
  if (calories !== null) {
    if (calories > 450) tips.push("This is a heavy meal — pair it with a light salad or skip dessert today.");
    else if (calories < 150) tips.push("Light choice! Add a protein like eggs or dal to stay full longer.");
    else tips.push("Balanced portion. Add vegetables for extra fiber and vitamins.");
  }
  if (left > 0) tips.push(`You have about ${Math.round(left)} kcal left for today's ${goal} kcal goal.`);
  else tips.push(`You're ${Math.round(-left)} kcal over today's goal — a 30-minute walk burns ~150 kcal.`);
  tips.push("Drink a glass of water before meals — it helps control portions.");
  return tips;
}
