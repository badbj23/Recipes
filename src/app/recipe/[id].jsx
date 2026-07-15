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

                    </View>
                </View>

            </ScrollView>
        </View>
    )
    }



export default RecipeDetails
const styles = StyleSheet.create({})
