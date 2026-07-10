import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GigListScreen } from "../screens/gigs/GigListScreen";
import { MyOrdersScreen } from "../screens/orders/MyOrdersScreen";
import { MyGigsScreen } from "../screens/freelancer/MyGigsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { colors } from "../theme/colors";

const Tab = createBottomTabNavigator();

const ICONS = {
  Explorar: { active: "compass", inactive: "compass-outline" },
  Pedidos: { active: "receipt", inactive: "receipt-outline" },
  "Mis Gigs": { active: "briefcase", inactive: "briefcase-outline" },
  Perfil: { active: "person", inactive: "person-outline" },
};

function TabIcon({ routeName, focused }) {
  const iconName = focused ? ICONS[routeName].active : ICONS[routeName].inactive;
  return (
    <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
      <Ionicons name={iconName} size={20} color={focused ? colors.white : colors.textSecondary} />
    </View>
  );
}

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { color: colors.heading },
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: ({ focused }) => <TabIcon routeName={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Explorar" component={GigListScreen} />
      <Tab.Screen name="Pedidos" component={MyOrdersScreen} />
      <Tab.Screen name="Mis Gigs" component={MyGigsScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    height: 64,
    paddingTop: 8,
  },
  iconWrapper: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapperActive: {
    backgroundColor: colors.primary,
  },
});
