import {Redirect, Stack, Tabs } from "expo-router"
import { useAuth } from "@clerk/clerk-expo"
import {Ionicons} from "@expo/vector-icons";
import {COLORS} from "../../../constants/colors";
import LoadingSpin from "../../../components/LoadingSpinner";

const TabsLayout = (props: any) => {
    const {isLoaded, isSignedIn} = useAuth();

    if (!isLoaded) {
        return <LoadingSpin />
    }

    if(!isSignedIn) return <Redirect href={"/(auth)/sign-in"} />
    return <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
            backgroundColor: COLORS.white,
            borderTopColor: COLORS.textLight,
            borderTopWidth: 1,
            paddingBottom: 8,
            paddingTop: 8,
            height: 80,
        },
        tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
        },

    }}>
        <Tabs.Screen name="index" options={{title:"Recipes", tabBarIcon:({color,size}) =>
        <Ionicons name="restaurant" size={size} color={color} /> }}
         />
        <Tabs.Screen name="search" options={{title:"Search", tabBarIcon:({color,size}) =>
                <Ionicons name="search" size={size} color={color} /> }}
        />
        <Tabs.Screen name="favorites" options={{title:"Favorites", tabBarIcon:({color,size}) =>
                <Ionicons name="heart" size={size} color={color} /> }}
        />

    </Tabs>
};


export default  TabsLayout