import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { LoadingView } from "../components/LoadingView";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { RegisterScreen } from "../screens/auth/RegisterScreen";
import { MainTabs } from "./MainTabs";
import { GigDetailScreen } from "../screens/gigs/GigDetailScreen";
import { CreateGigScreen } from "../screens/gigs/CreateGigScreen";
import { EditGigScreen } from "../screens/gigs/EditGigScreen";
import { OrderDetailScreen } from "../screens/orders/OrderDetailScreen";
import { GigOrdersScreen } from "../screens/freelancer/GigOrdersScreen";
import { AccountSwitcherScreen } from "../screens/AccountSwitcherScreen";
import { AddAccountScreen } from "../screens/AddAccountScreen";
import { colors } from "../theme/colors";

const Stack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.heading,
  headerTitleStyle: { fontWeight: "700" },
};

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.heading,
    border: colors.border,
  },
};

export function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingView />;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={screenOptions}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="GigDetail" component={GigDetailScreen} options={{ title: "Servicio" }} />
            <Stack.Screen name="CreateGig" component={CreateGigScreen} options={{ title: "Publicar Gig" }} />
            <Stack.Screen name="EditGig" component={EditGigScreen} options={{ title: "Editar Gig" }} />
            <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: "Pedido" }} />
            <Stack.Screen name="GigOrders" component={GigOrdersScreen} options={({ route }) => ({ title: route.params?.gigTitle || "Pedidos" })} />
            <Stack.Screen name="AccountSwitcher" component={AccountSwitcherScreen} options={{ title: "Cambiar de cuenta" }} />
            <Stack.Screen name="AddAccount" component={AddAccountScreen} options={{ title: "Agregar cuenta" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
