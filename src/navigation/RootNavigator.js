import { View, Text } from 'react-native'
import React, { useEffect, useState } from 'react'
import SplashScreen from "../screens/SplashScreen"
import { NavigationContainer } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { loadSession } from '../redux/authSlice';

import AuthStack from "./AuthStack";
import AppStack from "./AppStack";

export default function Navigator() {

  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [minDone, setMinDone] = useState(false);
  

  useEffect(() => {
    dispatch(loadSession());

    const t = setTimeout(() => setMinDone(true), 3000);
    return () => clearTimeout(t);
  }, [dispatch]);

   if (loading || !minDone) return <SplashScreen />;

  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  )
}