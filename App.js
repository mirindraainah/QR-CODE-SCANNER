import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { FontAwesome } from '@expo/vector-icons';
import Home from './ecrans/Home';
import Autre from './ecrans/Autre';
import QRCodeScanner from './ecrans/QRCodeScanner';
import ScanDetails from './ecrans/ScanDetails';
import { LogBox } from 'react-native'
import { useFonts } from 'expo-font';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

LogBox.ignoreAllLogs(true);

function HomeStack() {
  const [fontsLoaded] = useFonts({
    'Australian': require('./assets/fonts/Australian_Signature.otf'),
    'montserrat': require('./assets/fonts/Montserrat-Regular.ttf'),
  });
  return (
    <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: '#3b8d99',
      },
      headerTitleStyle: {
        fontFamily: 'montserrat',
        fontSize: 18,
      },
      headerTintColor: '#fff',
    }}>
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="QRCodeScanner" component={QRCodeScanner} screenOptions={{ headerShown: true }} />
      <Stack.Screen name="ScanDetails" component={ScanDetails} screenOptions={{ headerTitle:'Résultat' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === 'Accueil') {
              iconName = 'home';
            } else if (route.name === 'MonQR') {
              iconName = 'qrcode';
            }
            return <FontAwesome name={iconName} size={size} color={color} />;
          },
        })}
        tabBarOptions={{
          activeTintColor: '#3b8d99',
          inactiveTintColor: 'gray',
        }}
      >
        <Tab.Screen name="Accueil" component={HomeStack} options={{ headerShown: false }} />
        <Tab.Screen name="MonQR" component={Autre} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
