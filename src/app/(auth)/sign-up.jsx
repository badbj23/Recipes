import {Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput} from 'react-native'
import React, {useState} from 'react'
import {useRouter} from "expo-router";
import {useSignUp} from "@clerk/clerk-expo";
import {authStyles} from "../../../assets/styles/auth.styles";
import { Image } from "expo-image";
import {COLORS} from "../../../constants/colors";
import {Ionicons} from "@expo/vector-icons";
import VerifyEmail from "./verify-email";

const SignUp = () => {

    const router = useRouter();
    const { signUp, isLoaded } = useSignUp();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pendingVerification, setPendingVerification] = useState(false);


    const handleSignUp = async () => {
        if(!email || !password) return Alert.alert("Please enter a valid email");
        if(password.length < 6) return Alert.alert("Please enter at least 6 characters");

        if(!isLoaded) return;

        setLoading(true);

        try{
            await signUp.create({emailAddress:email, password});
            await signUp.prepareEmailAddressVerification({strategy: "email_code"})
            setPendingVerification(true)


        } catch (error) {
            Alert.alert("Error", error.errors?.[0]?.message || "Failed to create account");
            console.error(JSON.stringify(error, null, 2));
        } finally {

            setLoading(false);
        }
        };

        if (pendingVerification) return <VerifyEmail email={email} onBack={() =>setPendingVerification(false)} />
        
    return (
        <View style={authStyles.container}>
            <KeyboardAvoidingView style={authStyles.keyboardView}
                                  behavior={Platform.OS === 'ios'? 'padding' : 'height'}
                                  keyboardVerticalOffset={Platform.OS === 'ios'? '64' : '0'}>

                <ScrollView contentContainerStyle={authStyles.scrollContent}
                            showsVerticalScrollIndicator={false}

                >
                    <View>
                        <Image source={require("../../../assets/images/i2.png")}
                               style={authStyles.image}
                               contentFit="contain" />
                    </View>

                    <Text style={authStyles.title}>Create Account</Text>
                    <View style={authStyles.formContainer}>
                        <View style={authStyles.inputContainer}>
                            <TextInput style={authStyles.textInput}
                                       placeholder={"Enter your email"}
                                       placeholderTextColor={COLORS.textLight}
                                       value={email}
                                       onChangeText={setEmail}
                                       keyboardType={"email-address"}
                                       autoCapitalize={"none"}


                            />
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
                                          onPress={handleSignUp}
                                          disabled={loading}
                                          activeOpacity={0.8}>
                            <Text style={authStyles.buttonText}>{loading ? "Creating Account..." : "Sign-Up"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={authStyles.linkContainer} onPress={() => router.replace('/(auth)/sign-in')}>
                            <Text>Already have account: <Text style={authStyles.link}>Sign-In</Text></Text>
                        </TouchableOpacity>


                    </View>

                </ScrollView>

            </KeyboardAvoidingView>
            <Text>SignUp</Text>
        </View>
    )




}
export default SignUp
const styles = StyleSheet.create({})
