import { View, Text } from 'react-native'
import React from 'react'
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AppTabs from "./AppTabs"
import EditProfile from "../screens/profile/EditProfile"
import RecipeDetails from "../screens/home/RecipeDetails"
import CreateDiet from "../screens/myItem/Create"
import MyDietPlansScreen from "../screens/myItem/MyScreen"
import EditDiet from "../screens/myItem/EditScreen"
import DietPlanDetailsScreen from "../screens/myItem/MyDetailScreen";



export default function AppStack() {
    const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator >
      <Stack.Screen name="AppTabs" options={{headerShown:false}} component={AppTabs} />
      <Stack.Screen name="RecipeDetails" options={{headerShown:false}} component={RecipeDetails} />
      <Stack.Screen name="EditProfile"  options={{headerShown:false}} component={EditProfile} />
      <Stack.Screen name="CreateDiet"  options={{headerShown:false}} component={CreateDiet} />
      <Stack.Screen name="MyDietPlans"  options={{headerShown:false}} component={MyDietPlansScreen} />
      <Stack.Screen name="EditDiet"  options={{headerShown:false}} component={EditDiet} />
      <Stack.Screen name="DietPlanDetails" options={{headerShown:false}} component={DietPlanDetailsScreen} />
    </Stack.Navigator>
  )
}


