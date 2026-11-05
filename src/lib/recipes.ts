export type Ingredient = { item: string; qty: number; unit: string };
export type Recipe = { baseServings: number; time: string; ingredients: Ingredient[]; steps: string[] };

const R: Record<string, Recipe> = {
  "Pizza (cheese)": { baseServings: 4, time: "1 hr", ingredients: [
    { item: "Pizza dough", qty: 250, unit: "g" }, { item: "Tomato sauce", qty: 120, unit: "ml" },
    { item: "Mozzarella", qty: 150, unit: "g" }, { item: "Olive oil", qty: 1, unit: "tbsp" }, { item: "Dried oregano", qty: 1, unit: "tsp" }],
    steps: ["Preheat oven to 240°C.", "Stretch dough into a round base.", "Spread sauce, add cheese and oregano.", "Drizzle oil and bake 10–12 min until golden."] },
  Burger: { baseServings: 2, time: "25 min", ingredients: [
    { item: "Minced beef", qty: 250, unit: "g" }, { item: "Burger buns", qty: 2, unit: "pcs" }, { item: "Lettuce leaves", qty: 2, unit: "pcs" },
    { item: "Tomato slices", qty: 4, unit: "pcs" }, { item: "Cheese slices", qty: 2, unit: "pcs" }, { item: "Salt & pepper", qty: 1, unit: "pinch" }],
    steps: ["Season mince and shape into 2 patties.", "Grill 4 min per side; add cheese at the end.", "Toast buns.", "Assemble with lettuce and tomato."] },
  "French fries": { baseServings: 2, time: "35 min", ingredients: [
    { item: "Potatoes", qty: 400, unit: "g" }, { item: "Oil for frying", qty: 500, unit: "ml" }, { item: "Salt", qty: 1, unit: "tsp" }],
    steps: ["Cut potatoes into sticks and soak 15 min.", "Pat dry; fry at 160°C for 5 min.", "Fry again at 190°C until crisp.", "Drain and salt."] },
  "Steamed rice": { baseServings: 2, time: "20 min", ingredients: [{ item: "Rice", qty: 150, unit: "g" }, { item: "Water", qty: 300, unit: "ml" }, { item: "Salt", qty: 1, unit: "pinch" }],
    steps: ["Rinse rice until water is clear.", "Boil water with salt, add rice.", "Cover and simmer 15 min on low.", "Rest 5 min and fluff."] },
  Chapati: { baseServings: 4, time: "30 min", ingredients: [{ item: "Whole wheat flour", qty: 200, unit: "g" }, { item: "Water", qty: 120, unit: "ml" }, { item: "Ghee", qty: 1, unit: "tbsp" }, { item: "Salt", qty: 1, unit: "pinch" }],
    steps: ["Knead flour, salt and water into soft dough; rest 15 min.", "Divide into balls and roll thin.", "Cook on hot tawa, flipping until puffed.", "Brush with ghee."] },
  Dal: { baseServings: 3, time: "35 min", ingredients: [
    { item: "Toor dal", qty: 150, unit: "g" }, { item: "Onion", qty: 1, unit: "pcs" }, { item: "Tomato", qty: 1, unit: "pcs" },
    { item: "Turmeric", qty: 0.5, unit: "tsp" }, { item: "Cumin seeds", qty: 1, unit: "tsp" }, { item: "Ghee", qty: 1, unit: "tbsp" }],
    steps: ["Pressure cook dal with turmeric and water (3 whistles).", "Heat ghee, add cumin, onion, tomato.", "Add cooked dal and simmer 5 min.", "Salt to taste."] },
  Biryani: { baseServings: 4, time: "1 hr 15 min", ingredients: [
    { item: "Basmati rice", qty: 300, unit: "g" }, { item: "Chicken", qty: 500, unit: "g" }, { item: "Yogurt", qty: 150, unit: "g" },
    { item: "Onions (fried)", qty: 2, unit: "pcs" }, { item: "Biryani masala", qty: 2, unit: "tbsp" }, { item: "Ghee", qty: 2, unit: "tbsp" }],
    steps: ["Marinate chicken in yogurt and masala 30 min.", "Parboil rice 70%.", "Layer chicken, rice and fried onions.", "Seal and cook on low 25 min (dum)."] },
  Idli: { baseServings: 4, time: "20 min (+ overnight)", ingredients: [{ item: "Idli rice", qty: 200, unit: "g" }, { item: "Urad dal", qty: 70, unit: "g" }, { item: "Salt", qty: 1, unit: "tsp" }],
    steps: ["Soak rice and dal separately 5 hrs.", "Grind to batter, ferment overnight.", "Salt, pour into idli moulds.", "Steam 10–12 min."] },
  "Masala dosa": { baseServings: 4, time: "40 min", ingredients: [
    { item: "Dosa batter", qty: 400, unit: "ml" }, { item: "Potatoes (boiled)", qty: 3, unit: "pcs" }, { item: "Onion", qty: 1, unit: "pcs" },
    { item: "Mustard seeds", qty: 1, unit: "tsp" }, { item: "Oil", qty: 2, unit: "tbsp" }],
    steps: ["Make potato masala with mustard, onion and mashed potato.", "Spread batter thin on hot pan.", "Drizzle oil, cook until crisp.", "Fill with masala and fold."] },
  Samosa: { baseServings: 6, time: "1 hr", ingredients: [
    { item: "All-purpose flour", qty: 200, unit: "g" }, { item: "Potatoes (boiled)", qty: 3, unit: "pcs" }, { item: "Green peas", qty: 50, unit: "g" },
    { item: "Garam masala", qty: 1, unit: "tsp" }, { item: "Oil for frying", qty: 500, unit: "ml" }],
    steps: ["Make stiff dough with flour, oil and water.", "Cook potato-pea filling with spices.", "Shape cones, fill and seal.", "Deep fry on medium heat until golden."] },
  "Caesar salad": { baseServings: 2, time: "15 min", ingredients: [
    { item: "Romaine lettuce", qty: 1, unit: "head" }, { item: "Croutons", qty: 40, unit: "g" }, { item: "Parmesan", qty: 30, unit: "g" }, { item: "Caesar dressing", qty: 4, unit: "tbsp" }],
    steps: ["Wash and chop lettuce.", "Toss with dressing.", "Top with croutons and parmesan."] },
  "Grilled chicken": { baseServings: 2, time: "30 min", ingredients: [
    { item: "Chicken breasts", qty: 2, unit: "pcs" }, { item: "Olive oil", qty: 1, unit: "tbsp" }, { item: "Garlic", qty: 2, unit: "cloves" }, { item: "Lemon juice", qty: 1, unit: "tbsp" }, { item: "Salt & pepper", qty: 1, unit: "pinch" }],
    steps: ["Marinate chicken in oil, garlic, lemon, seasoning 15 min.", "Grill 6–7 min per side.", "Rest 5 min before slicing."] },
  "Boiled egg": { baseServings: 1, time: "12 min", ingredients: [{ item: "Eggs", qty: 1, unit: "pcs" }, { item: "Water", qty: 500, unit: "ml" }],
    steps: ["Bring water to a boil.", "Lower in egg; cook 9–10 min.", "Cool in ice water and peel."] },
  "Salmon fillet": { baseServings: 2, time: "20 min", ingredients: [{ item: "Salmon fillets", qty: 2, unit: "pcs" }, { item: "Butter", qty: 1, unit: "tbsp" }, { item: "Lemon", qty: 0.5, unit: "pcs" }, { item: "Dill", qty: 1, unit: "tsp" }],
    steps: ["Season salmon.", "Sear skin-side down 4 min.", "Flip, add butter and baste 3 min.", "Finish with lemon and dill."] },
  Pasta: { baseServings: 2, time: "20 min", ingredients: [{ item: "Dry pasta", qty: 160, unit: "g" }, { item: "Tomato sauce", qty: 200, unit: "ml" }, { item: "Garlic", qty: 2, unit: "cloves" }, { item: "Olive oil", qty: 1, unit: "tbsp" }],
    steps: ["Boil pasta in salted water until al dente.", "Sauté garlic in oil, add sauce.", "Toss pasta in sauce."] },
  "Sushi roll": { baseServings: 1, time: "45 min", ingredients: [
    { item: "Sushi rice (cooked)", qty: 150, unit: "g" }, { item: "Nori sheet", qty: 1, unit: "pcs" }, { item: "Cucumber", qty: 30, unit: "g" }, { item: "Salmon", qty: 40, unit: "g" }, { item: "Rice vinegar", qty: 1, unit: "tbsp" }],
    steps: ["Season rice with vinegar.", "Spread rice on nori.", "Add fillings and roll tightly.", "Cut into 6 pieces."] },
  Oatmeal: { baseServings: 1, time: "10 min", ingredients: [{ item: "Rolled oats", qty: 40, unit: "g" }, { item: "Milk", qty: 200, unit: "ml" }, { item: "Honey", qty: 1, unit: "tsp" }],
    steps: ["Simmer oats in milk 5 min, stirring.", "Sweeten with honey and top with fruit."] },
  "Chocolate cake": { baseServings: 8, time: "1 hr", ingredients: [
    { item: "Flour", qty: 200, unit: "g" }, { item: "Sugar", qty: 200, unit: "g" }, { item: "Cocoa powder", qty: 50, unit: "g" },
    { item: "Eggs", qty: 2, unit: "pcs" }, { item: "Milk", qty: 240, unit: "ml" }, { item: "Oil", qty: 120, unit: "ml" }],
    steps: ["Preheat oven to 180°C.", "Mix dry, then wet ingredients.", "Pour into tin and bake 30–35 min.", "Cool before slicing."] },
  "Ice cream": { baseServings: 6, time: "20 min (+ freezing)", ingredients: [{ item: "Heavy cream", qty: 400, unit: "ml" }, { item: "Condensed milk", qty: 200, unit: "ml" }, { item: "Vanilla extract", qty: 1, unit: "tsp" }],
    steps: ["Whip cream to stiff peaks.", "Fold in condensed milk and vanilla.", "Freeze 6 hrs."] },
};

export const getRecipe = (name: string): Recipe | undefined => R[name];

export function scaleQty(qty: number, base: number, servings: number): string {
  const v = (qty * servings) / base;
  return String(Math.round(v * 100) / 100);
}
