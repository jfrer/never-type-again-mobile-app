import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import ManualConnectionModal from "../screens/ManualConnectionModal";
import SettingsScreen from "../screens/SettingsScreen";
import TabBar from "./TabBar";

const RootStack = createNativeStackNavigator();

function RootStackNavigator(): React.JSX.Element {
  return (
    <RootStack.Navigator>
        <RootStack.Group>
          <RootStack.Screen name='Doc Lens' component={MainTabBar} ></RootStack.Screen>
        </RootStack.Group>
        <RootStack.Group screenOptions={{ presentation: 'modal' }}>
        <RootStack.Screen name='Manual Connection' component={ManualConnectionModal}></RootStack.Screen>
      </RootStack.Group>
      </RootStack.Navigator>
  )
}

function MainTabBar() {
  return(
    <TabBar screens={
      [{name: 'Home', component: HomeScreen, iconName: 'home'},
       {name: 'Settings', component: SettingsScreen, iconName: 'settings'}
      ]}>
    </TabBar>
  )
}

export default RootStackNavigator;