import {Alert, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native'
import React, {useEffect, useState} from 'react'
import { useClerk, useUser} from "@clerk/clerk-expo"
import {API_URL} from "../../../constants/api";
import {favoritesStyles} from "../../../assets/styles/favorites.styles";
import {COLORS} from "../../../constants/colors";
import {Ionicons} from "@expo/vector-icons";
import RecipeCard from "../../../components/RecipeCard";
import NoFavoritesFound from "../../../components/NoFavoritesFound";
import LoadingSpin from "../../../components/LoadingSpinner";

const Favorites = () => {
        const {signOut} = useClerk();
        const { user } = useUser();
        const [loading, setLoading] = useState(true);
        const [favoriteRecipes, setFaveRecipes] = useState([]);

        useEffect(() => {
            if (!user?.id) return;
            const loadFavorites = async () => {
                try{
                    const response = await fetch(`${API_URL}/api/favorites/${user.id}`)
                    if(!response.ok) throw new Error("Failed to fetch favorites from API");

                    const faves = await response.json();

                    const transformedFaves = faves.map(fave => ({
                        ...fave,
                            id: fave.recipeId,
                    }))

                    setFaveRecipes(transformedFaves);

                } catch (error){
                    Alert.alert("Error", "failed to load");

                }finally {
                    setLoading(false);

                }

            }
            loadFavorites();
        }, [user.id])

    const handleSignOut = () => {
            Alert.alert("Logout, Are you sure?", [
                {text:"Cancel", style: "cancel"},
                {text:"Logout", style: "destructive", onPress: signOut},

            ]);
    };

    if(loading) return <LoadingSpin message="Loading your faves..."></LoadingSpin>

    return (
        <View style={favoritesStyles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={favoritesStyles.header}>
                <Text style={favoritesStyles.title}>Faves</Text>
                <TouchableOpacity style={favoritesStyles.logoutButton}
                                  onPress={handleSignOut} />
                    <Ionicons name="log-out-outline" size={22} color={COLORS.text} />
                </View>
                
                <View style={favoritesStyles.recipesSection}>
                    <FlatList data={favoriteRecipes} renderItem={({item}) => <RecipeCard recipe={item}/> }
                              keyExtractor={(item) => item.id.toString()}
                              numColumns={2}
                              columnWrapperStyle={favoritesStyles.row}
                              contentContainerStyle={favoritesStyles.recipesGrid}
                              scrollEnabled={false}
                              ListEmptyComponent={<NoFavoritesFound />}
                    />
                    
                </View>
            </ScrollView>
        </View>
    )
}
export default Favorites

