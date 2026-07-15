import {
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    FlatList,
    RefreshControlComponent,
    RefreshControl
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { MealApi } from "../../../services/mealAPI";
import { homeStyles } from "../../../assets/styles/home.styles";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../../constants/colors";
import CategoryFilter from "../../../components/CategoryFilter";
import RecipeCard from "../../../components/RecipeCard";


const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const Home = () => {
    const router = useRouter();

    const [selected, setSelected] = useState(null);
    const [recipes, setRecipes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [featuredRecipes, setFeaturedRecipes] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        try {
            setLoading(true);

            const [apiCategories, randomMeals, featuredMeal] = await Promise.all([
                MealApi.searchCategories(),
                MealApi.searchMultipleRandomMeals(12),
                MealApi.searchRandomMeal(),
            ]);

            const transformCategories = (apiCategories || []).map((cat, index) => ({
                id: index + 1,
                name: cat.strCategory,
                image: cat.strCategoryThumb,
                description: cat.strCategoryDescription,
            }));

            setCategories(transformCategories);

            const transformMeals = (randomMeals || [])
                .map((meal) => MealApi.transformMealData(meal))
                .filter((meal) => meal !== null);

            setRecipes(transformMeals);

            const transformFeature = MealApi.transformMealData(featuredMeal);
            setFeaturedRecipes(transformFeature);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    };

    const loadCategoryData = async (category) => {
        try {
            const meals = await MealApi.searchByCategory(category);

            const transformedMeals = (meals || [])
                .map((meal) => MealApi.transformMealData(meal))
                .filter((meal) => meal !== null);

            setRecipes(transformedMeals);
        } catch (error) {
            console.error("Error loading category data:", error);
            setRecipes([]);
        }
    };

    const handleCategory = async (category) => {
        setSelected(category);
        await loadCategoryData(category);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }

    useEffect(() => {
        loadData();
    }, []);

    return (
        <View style={homeStyles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={homeStyles.scrollContent}
                refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={COLORS.primary} />

                }
            >
                <View style={homeStyles.welcomeSection}>
                    <Image
                        source={require("../../../assets/images/lamb.png")}
                        style={{ width: 100, height: 100 }}
                    />

                    <Image
                        source={require("../../../assets/images/chicken.png")}
                        style={{ width: 100, height: 100 }}
                    />

                    <Image
                        source={require("../../../assets/images/pork.png")}
                        style={{ width: 100, height: 100 }}
                    />
                </View>

                {featuredRecipes && (
                    <View style={homeStyles.featuredSection}>
                        <TouchableOpacity
                            style={homeStyles.featuredCard}
                            activeOpacity={0.9}
                            onPress={() => router.push(`/recipe/${featuredRecipes.id}`)}
                        >
                            <View style={homeStyles.featuredImageContainer}>
                                <Image
                                    source={{ uri: featuredRecipes.image }}
                                    style={homeStyles.featuredImage}
                                    contentFit="cover"
                                    transition={500}
                                />

                                <View style={homeStyles.featuredOverlay}>
                                    <View style={homeStyles.featuredBadge}>
                                        <Text style={homeStyles.featuredBadgeText}>
                                            Featured
                                        </Text>
                                    </View>
                                </View>

                                <View style={homeStyles.featuredContent}>
                                    <Text
                                        style={homeStyles.featuredTitle}
                                        numberOfLines={2}
                                    >
                                        {featuredRecipes.title}
                                    </Text>

                                    <View style={homeStyles.featuredMeta}>
                                        <View style={homeStyles.metaItem}>
                                            <Ionicons
                                                name="time-outline"
                                                size={16}
                                                color={COLORS.white}
                                            />
                                            <Text style={homeStyles.metaText}>
                                                {featuredRecipes.cooktime}
                                            </Text>
                                        </View>

                                        <View style={homeStyles.metaItem}>
                                            <Ionicons
                                                name="people-outline"
                                                size={16}
                                                color={COLORS.white}
                                            />
                                            <Text style={homeStyles.metaText}>
                                                {featuredRecipes.servings}
                                            </Text>
                                        </View>

                                        <View style={homeStyles.metaItem}>
                                            <Ionicons
                                                name="location-outline"
                                                size={16}
                                                color={COLORS.white}
                                            />
                                            <Text style={homeStyles.metaText}>
                                                {featuredRecipes.area}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>
                )}
                {categories.length > 0 && (
                    <CategoryFilter
                        categories = {categories}
                        selected = {selected}
                        onSelect = {handleCategory}
                        />
                )}
                <View style={homeStyles.recipesSection}>
                    <View style={homeStyles.sectionHeader}>
                        <Text style={homeStyles.sectionTitle}>{selected}</Text>
                    </View>
                    {recipes.length > 0 ? (
                        <FlatList data={recipes}
                                  renderItem={({ item}) => <RecipeCard recipe={item} />}
                                  keyExtractor={(item) => item.id.toString()}
                                  numColumns={2}
                                  columnWrapperStyle={homeStyles.row}
                                  contentContainerStyle={homeStyles.recipesGrid}
                                  scrollEnabled={false} />
                                 // ListEmptyComponent={<View style={homeStyles.emptyState}>
                                 //     <Ionicons name="restaurant-outline" size={64} color={COLORS.textLight} />
                                 //     <Text style={homeStyles.emptyTitle}>No recipes found</Text>
                                  //    <Text style={homeStyles.emptyDescription}>Try a different Category</Text>
                                  //</View>}/>
                        ) : (<View style={homeStyles.emptyState}>
                            <Ionicons name="restaurant-outline" size={64} color={COLORS.textLight} />
                            <Text style={homeStyles.emptyTitle}>No recipes found</Text>
                            <Text style={homeStyles.emptyDescription}>Try a different Category</Text>
                        </View>

                    )}

                </View>
            </ScrollView>
        </View>
    );
};

export default Home;