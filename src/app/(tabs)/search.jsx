import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList} from 'react-native';
import {MealApi as MealAPI, MealApi} from "../../../services/mealAPI";
import {Debounce} from "../../../hooks/useDebounce";
import {searchStyles} from "../../../assets/styles/search.styles";
import {Ionicons} from "@expo/vector-icons";
import {COLORS} from "../../../constants/colors";
import RecipeCard from "../../../components/RecipeCard";
import LoadingSpin from "../../../components/LoadingSpinner";

const Search = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);

    const debounceResults = Debounce(searchQuery, 300)

    const performSearch = async (query) => {
        if(!query.trim()){
            const randoms = await MealAPI.searchRandomMeal(12)
            return randoms.map(meal => MealAPI.transformMealData(meal)).filter(
                meal => meal !== null
            )
        }

        // search name then ingredients

        const nameResults = await MealAPI.searchMealByName(query);
        let results = nameResults;

        if(results.length === 0){
            const ingredientsResults = await MealAPI.searchIngredients(query);
            results = ingredientsResults;
        }

        return results.slice(0,12).map((meal) => MealAPI.transformMealData(meal))
            .filter(meal => meal !== null);

    }


    useEffect(() => {
        const loadInitialData = async () => {
            try{
                const results = await performSearch("")
                setRecipes(results)
            } catch (error) {
                console.log("Error loading data", error)

            } finally {
                setInitialLoad(false);

            }
        };
        loadInitialData();
    }, [])

    useEffect(() => {
        if (initialLoad) return;


        const handleSearch = async () => {
            setLoading(true);

            try {
                const results = await performSearch(debounceResults)
                setRecipes(results)

            } catch (error) {
                console.log("Error loading data", error)
                setRecipes([])

            } finally {
                setLoading(false);
            }
        }
        handleSearch()

    }, [debounceResults, initialLoad]);

    if(initialLoad) {
        return <LoadingSpin message="Loading your search..."></LoadingSpin>;
    }


    return(
        <View style={searchStyles.container}>
            <View style={searchStyles.searchSection}>
                <View style={searchStyles.searchContainer}>
                    <Ionicons
                        name="search"
                        size={20}
                        color={COLORS.textLight}
                        style={searchStyles.searchIcon} />
                    <TextInput
                        style={searchStyles.searchInput}
                        placeholder="Search"
                        placeholderTextColor={COLORS.textLight}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        returnKeyType="search" />

                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery("")}
                                          style={searchStyles.clearButton}>
                            <Ionicons name="close-cirle" size={20}  color={COLORS.textLight} />
                            </TouchableOpacity>
                    )}

                </View>
            </View>

            <View style={searchStyles.resultsSection}>
                <View style={searchStyles.resultsHeader}>
                    <Text style={searchStyles.resultsTitle}>
                        {searchQuery ? `Results for "${searchQuery}"` : "Popular Recipes"}
                    </Text>
                    <Text style={searchStyles.resultsCount}>{recipes.length} found</Text>
                </View>
                {loading ? (
                    <View style={searchStyles.loadingContainer}>
                        <LoadingSpin message="Loading your recipes..." size="small"></LoadingSpin>
                    </View>

                ) : (
                    <FlatList
                        data={recipes}
                        renderItem={({item}) => <RecipeCard recipe={item}/>}
                        keyExtractor={(item) => item.id.toString()}
                        numColumns={2}
                        columnWrapperStyle={searchStyles.row}
                        contentContainerStyle={searchStyles.recipesGrid}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={<NoResultsFound />}
                    />
                )}
            </View>



        </View>

    )
}
export default Search;


function NoResultsFound() {
    return (
        <View style={searchStyles.emptyState}>
            <Ionicons name="search-outline" size={64} color={COLORS.textLight} />
            <Text style={searchStyles.emptyTitle}>No found</Text>
            <Text style={searchStyles.emptyDescription}>Try using different words</Text>
        </View>
    )
}