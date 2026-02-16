import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react'
import Ionicons from 'react-native-vector-icons/Ionicons';
import Home from "../screens/home/Home"
import MyDietPlansScreen from "../screens/myItem/MyScreen"
import Favourites from "../screens/favourite/Favourites"
import Profile from "../screens/profile/Profile"

export default function AppTabs() {
    const Tab = createBottomTabNavigator();
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
        
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused
              ? 'home'
              : 'home-outline';
          } else if (route.name === 'MyDietPlans') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          }
           else if (route.name === 'Favourites') {
            iconName = focused ? 'heart' : 'heart-outline';
          }
          else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'blue',
        tabBarInactiveTintColor: 'gray',
      })}>
      <Tab.Screen name="Home" options={{headerShown:false}} component={Home} />
      <Tab.Screen name="MyDietPlans"  options={{headerShown:false, title: 'My Diet'}} component={MyDietPlansScreen} />
      <Tab.Screen name="Favourites"  options={{headerShown:false}} component={Favourites} />
      <Tab.Screen name="Profile"  options={{headerShown:false}} component={Profile} />
    </Tab.Navigator>
  )
}


