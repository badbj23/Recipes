const BASE = "https://www.themealdb.com/api/json/v1/1";

export const MealApi = {
    searchMealByName: async (query) => {
        try {
            const response = await fetch(`${BASE}/search.php?s=${encodeURIComponent(query)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    searchMealById: async (id) => {
        try {
            const response = await fetch(
                `${BASE}/lookup.php?i=${encodeURIComponent(id)}`
            );
            const data = await response.json();
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    searchRandomMeal: async (query) => {
        try {
            const response = await fetch(`${BASE}/random.php`);
            const data = await response.json();
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    searchMultipleRandomMeals: async (count = 6) => {
        try {
            const promises = Array(count).fill().map(() => MealApi.searchRandomMeal());
            const meals = await Promise.all(promises);
            return meals.filter((meal) => meal !== null);
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    searchCategories: async () => {
        try {
            const response = await fetch(`${BASE}/categories.php`);
            const data = await response.json();
            return data.categories || [];
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    searchIngredients: async (ingredient) => {
        try {
            const response = await fetch(`${BASE}/filter.php?i=${encodeURIComponent(ingredient)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    searchByCategory: async (category) => {
        try {
            const response = await fetch(`${BASE}/filter.php?c=${encodeURIComponent(category)}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    transformMealData: (meal) => {
        if (!meal) return null;

        const ingredients = [];

        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];

            if (ingredient && ingredient.trim()) {
                ingredients.push(
                    `${measure?.trim() || ""} ${ingredient.trim()}`.trim()
                );
            }
        }

        const instructions = meal.strInstructions
            ? meal.strInstructions
                .split(/\r?\n/)
                .filter((step) => step.trim())
            : [];

        return {
            id: meal.idMeal,
            title: meal.strMeal,
            description: meal.strInstructions
                ? meal.strInstructions.substring(0, 120) + "..."
                : "Delicious meal",
            image: meal.strMealThumb,
            cooktime: "30 minutes",
            servings: 4,
            category: meal.strCategory || "Main course",
            area: meal.strArea,
            ingredients,
            instructions,
            originalData: meal,
        };
    },
}

