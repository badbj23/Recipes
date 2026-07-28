import {ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native'
import React, {useEffect, useState} from 'react'
import {useLocalSearchParams, useRouter} from "expo-router";
import {useUser} from "@clerk/clerk-expo";
import {API_URL} from "../../../constants/api";
import {MealApi as MealAPI} from "../../../services/mealAPI";
import LoadingSpin from "../../../components/LoadingSpinner";
import {recipeDetailStyles} from "../../../assets/styles/recepie-detail.styles";
import {Ionicons} from "@expo/vector-icons";
import {COLORS} from "../../../constants/colors";
import {LinearGradient} from "expo-linear-gradient";
import { Image } from "expo-image";
import {WebView} from "react-native-webview";


const RecipeDetails = () => {
    const {id} = useLocalSearchParams()
    const router = useRouter();

    const [recipe, setRecipe] = useState(null);
    const [isSaved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isSaving, setSaving] = useState(false);

    const { user } = useUser();
    const userId = user?.id;

    useEffect(() => {
        const checkSaved = async () => {
            try{
                const response = await fetch(`${API_URL}/api/favorites/${userId}` );
                const favorites = await response.json();
                const isRecipeSaved = favorites.some((fav) => fav.recipeId === parseInt(recipeId));
                setSaved(isRecipeSaved);
            } catch (error) {
                console.log("Error checking for savings", error);
            }
        };

        const loadRecipeDetails = async () => {
            setLoading(true);
            try{
                const mealData = await MealAPI.searchMealById(recipe);
                if(mealData) {
                    const transRecipe = MealAPI.transformMealData(mealData);

                    const withVideo = {
                        ...transRecipe,
                        youtubeUrl: mealData.strYoutube || null,
                    };
                    setRecipe(withVideo);
                }

            } catch (error) {
                console.log("Error checking for Deets", error);

            } finally {
                setLoading(false);
            }

            }

            checkSaved();
            loadRecipeDetails();


    }, [recipe, userId]);

    const getYoutube = (url) => {
        const videoId = url.split("v=")[1]
        return `https://www.youtube.com/embed/${videoId}`

    }

    const toggleSave = async () => {
        setSaving(true);
        try {
            if (isSaved) {
                const response = await fetch(`${API_URL}/api/favorites/${userId}/${recipe}`, {
                    method: "DELETE",
                });
                if (!response.ok) throw new Error("Failed to  delete");

                setSaved(false);
            } else {
                const response = await fetch(`${API_URL}/api/favorites`, {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        userId,
                        recipeId: parseInt(recipe),
                        title: recipe.title,
                        image: recipe.image,
                        cookTime: recipe.cookTime,
                        servings: recipe.servings,

                    }),
                });
                if (!response.ok) throw new Error("Failed to save");
                setSaved(true);
            }


            }
        catch (error) {
            console.log("Error checking for saving", error);

            } finally {
            setSaving(false);
        }


        }
        if (loading) return <LoadingSpin message="Loading recipe deets" />;

    return (
        <View style={recipeDetailStyles.container}>
            <ScrollView>
                {/* Header */}
                <View style={recipeDetailStyles.headerContainer}>
                    <View style={recipeDetailStyles.imageContainer}>
                        <Image source={{uri: recipe.image}}
                               style={recipeDetailStyles.headerImage}
                               contentFit="cover" />
                    </View>

                    <LinearGradient colors={["transparent", "rgba(0,0,0,0.5)", "rgba(0,0,0,0.8)"]}
                    style={recipeDetailStyles.gradientOverlay}/>

                    <View style={recipeDetailStyles.floatingButtons}>
                        <TouchableOpacity style={recipeDetailStyles.floatingButton} onPress={() => router.back()}>

                            <Ionicons name="arrow-back" size={24}  color={COLORS.white} />

                            </TouchableOpacity>

                        <TouchableOpacity style={[recipeDetailStyles.floatingButton, {backgroundColor: isSaving ? COLORS.gray : COLORS.primary},]}
                        onPress={toggleSave} disabled={isSaving}>
                            <Ionicons name={isSaving ? "hourglass" : isSaved ? "bookmark" : "bookmark-outline"}
                                      size={24}
                                      color={COLORS.white} />/

                        </TouchableOpacity>

                        <View style={recipeDetailStyles.titleSection}>
                            <View style={recipeDetailStyles.categoryBadge}>
                                <Text style={recipeDetailStyles.categoryText}>{recipe.category}</Text>
                            </View>
                            <Text style={recipeDetailStyles.recipeTitle}>{recipe.title}</Text>
                            {recipe.area && (
                                <View style={recipeDetailStyles.locationRow}>
                                    <Ionicons name="location" size={16} color={COLORS.white} />
                                    <Text style={recipeDetailStyles.locationText}>{recipe.area} Cuisine</Text>
                                </View>
                            )}

                        </View>

                    </View>
                    <View style={recipeDetailStyles.contentSection}>
                        <View style={recipeDetailStyles.statsContainer}>
                            <View style={recipeDetailStyles.statCard}>
                                <LinearGradient colors={["#FF6B6B", "#FF8E53"]} style={recipeDetailStyles.statIconContainer}>
                                    <Ionicons name="time" size={20} color={COLORS.white} />
                                </LinearGradient>
                                <Text style={recipeDetailStyles.statValue}>{recipe.cookTime}</Text>
                                <Text style={recipeDetailStyles.statLabel}>Prep Time</Text>
                            </View>
                            <View style={recipeDetailStyles.statCard}>
                                <LinearGradient colors={["#4ECDC4", "#44A08D"]} style={recipeDetailStyles.statIconContainer}>
                                    <Ionicons name="people" size={20} color={COLORS.white} />
                                </LinearGradient>
                                <Text style={recipeDetailStyles.statValue}>{recipe.servings}</Text>
                                <Text style={recipeDetailStyles.statLabel}>Servings</Text>
                            </View>
                        </View>
                    </View>
                    {recipe.youtubeUrl && (
                        <View style={recipeDetailStyles.sectionContainer}>
                            <View style={recipeDetailStyles.sectionTitleRow}>
                                <LinearGradient colors={["#FF0000", "#CC0000"]} style={recipeDetailStyles.sectionIcon}>
                                    <Ionicons name="play" size={16} color={COLORS.white} />
                                </LinearGradient>

                                <Text style={recipeDetailStyles.sectionTitle}>Video Tutorial</Text>

                            </View>
                            <View style={recipeDetailStyles.videoCard}>
                                <WebView style={recipeDetailStyles.webview}
                                         source={{ uri: getYoutube(recipe.youtubeUrl) }}
                                         allowsFullscreenVideomediaPlaybackRequiresUserAction={false}>

                                </WebView>
                            </View>

                        </View>
                    )}

                    <View style={recipeDetailStyles.sectionContainer}>
                        <View style={recipeDetailStyles.sectionTitleRow}>
                            <LinearGradient colors={[COLORS.primary, COLORS.primary + "80"]}
                                            style={recipeDetailStyles.sectionIcon}>
                                <Ionicons name="list" size={16} color={COLORS.white} />
                            </LinearGradient>
                            <Text style={recipeDetailStyles.sectionTitle}>Ingredients</Text>
                            <View style={recipeDetailStyles.countBadge}>
                                <Text style={recipeDetailStyles.countText}>{recipe.ingredients.length}</Text>
                            </View>
                        </View>

                        <View style={recipeDetailStyles.ingredientsGrid}>
                            {recipe.ingredients.map((ingredient, index) => (
                                <View key={index} style={recipeDetailStyles.ingredientCard}>
                                    <View style={recipeDetailStyles.ingredientNumber}>
                                        <Text style={recipeDetailStyles.ingredientNumberText}>{index + 1}</Text>
                                    </View>
                                    <View>
                                        
                                    </View>
                                </View>


                            ))}

                        </View>

                    </View>


                </View>


            </ScrollView>
        </View>
    )
    }



export default RecipeDetails
const styles = StyleSheet.create({})
