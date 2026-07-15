import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'
import React, {useState} from 'react'
import {useSignUp} from "@clerk/clerk-expo";
import {authStyles} from "../../../assets/styles/auth.styles";
import {Image} from "expo-image";
import {COLORS} from "../../../constants/colors";

const VerifyEmail = ({email, onBack}) => {
    const { isLoaded, signUp, setActive } = useSignUp();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);

    const handleVerification = async () => {
        if(!isLoaded) return;
        setLoading(true);

        try{
            const signUpAttempt = await signUp.attemptEmailAddressVerification({code})

            if(signUpAttempt.status === "complete"){
                await setActive({session:signUpAttempt.createSessionId})
            } else {
                Alert.alert("Error", "Verification Failed")
                console.error(JSON.stringify(error, null, 2))
            }

        } catch (error) {
            Alert.alert("Error", error.errors?.[0]?.message || "Verification Failed")
            console.error(JSON.stringify(error, null, 2))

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
                        <Image source={require("../../../assets/images/i3.png")}
                               style={authStyles.image} contentFit="contain"></Image>

                    </View>
            <Text style={authStyles.title}>VerifyEmail</Text>
                    <Text style={authStyles.subtitle}>We&apos;ve sent a verification code to {email}</Text>
                    <View style={authStyles.formContainer}>
                        <View style={authStyles.inputContainer}>
                        <TextInput
                            style={authStyles.textInput}
                            placeholder="Enter Verification code"
                            placeholderTextColor={COLORS.textLight}
                            value={code}
                            onChangeText={setCode}
                            keyboardType='number-pad'
                            autoCapitalize='none' />
                        </View>
                        <TouchableOpacity style={[authStyles.authButton, loading && authStyles.buttonDisabled]}
                                          onPress={handleVerification}
                                          disabled={loading}
                                          activeOpacity={0.8}>
                            <Text style={authStyles.buttonText}>{loading ? "Verifying..." : "Verify Email"}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={authStyles.linkContainer} onPress={onBack}>
                            <Text style={authStyles.link}>Back to Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    )
}
export default VerifyEmail
const styles = StyleSheet.create({})
