import {Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View, Platform, TouchableOpacity, TextInput} from 'react-native'
import React, {useState} from 'react'
import { useSignIn } from '@clerk/clerk-expo'
import { useRouter } from 'expo-router'
import {authStyles} from '../../../assets/styles/auth.styles'
import {COLORS} from "../../../constants/colors";
import {Ionicons} from "@expo/vector-icons";
import { Image } from "expo-image";

const SignIn = () => {
    const router = useRouter();
    const { signIn, setActive, isLoaded } = useSignIn();
    const [email, setEmail] = useState("");
    const [ password, setPassword ] = useState("");
    const [ showPassword, setShowPassword ] = useState(false);
    const [ loading, setLoading] = useState(false);


    const handleSignIn = async () => {
        if(!email || !password){
            Alert.alert("Error, Please fill out all fields")
            return
        }

        if(!isLoaded) return;

        setLoading(true);

        try{
            const result = await signIn.create({
                identifier: email,
                password: password,
            });
            if (signIn.status === "complete") {
                await setActive({session:signIn.createdSessionId})
            } else {
                Alert.alert("Error, signIn failed")
            }

        } catch (error) {
            Alert.alert("Error", error.errors?.[0]?.message || "sign in failed");

        } finally {
            setLoading(false);

        }


    }

    return (
        <View style={authStyles.container}>
            <KeyboardAvoidingView style={authStyles.keyboardView}
                                  behavior={Platform.OS === 'ios'? 'padding' : 'height'}
                                  keyboardVerticalOffset={Platform.OS === 'ios'? '64' : '0'}>


                <ScrollView contentContainerStyle={authStyles.scrollContent}
                showsVerticalScrollIndicator={true}>

                    <View style={authStyles.imageContainer}>
                        <Image source={require("../../../assets/images/i1.png")}
                               style={authStyles.image} contentFit="contain"></Image>

                    </View>
                    <Text style={authStyles.title}> Welcome Back</Text>
                    <View style={authStyles.formContainer}>
                        <View style={authStyles.inputContainer}>
                            <TextInput
                            style={authStyles.textInput}
                            placeholder="Enter Email"
                            placeholderTextColor={COLORS.textLight}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType='email-address'
                            autoCapitalize='none' />

                        </View>
                        <View style={authStyles.inputContainer}>
                            <TextInput
                                style={authStyles.textInput}
                                placeholder="Enter Password"
                                placeholderTextColor={COLORS.textLight}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize='none' />
                            <TouchableOpacity style={authStyles.eyeButton}
                            onPress={() => setShowPassword(!showPassword)}>
                                <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"}
                                          size={20}
                                          color={COLORS.textLight} />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
                                          onPress={handleSignIn}
                                          disabled={loading}
                                          activeOpacity={0.8}>
                            <Text style={authStyles.buttonText}>{loading ? "Signing In..." : "Sign-In"}</Text>
                        </TouchableOpacity>

                    </View>

                    <TouchableOpacity style={authStyles.linkContainer} onPress={() => router.replace('/(auth)/sign-up')}>
                        <Text>Don't have account: <Text style={authStyles.link}>Sign-Up</Text></Text>
                    </TouchableOpacity>


                </ScrollView>


            </KeyboardAvoidingView>
        </View>
    )
}
export default SignIn
const styles = StyleSheet.create({})
