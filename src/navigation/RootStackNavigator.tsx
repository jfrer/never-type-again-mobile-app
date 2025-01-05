import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ManualConnectionModal from '../screens/ManualConnectionModal';
import SettingsScreen from '../screens/SettingsScreen';
import TabBar from './TabBar';
import SendTextModal from '../screens/SendTextModal';
import ScanQRCodeModal from '../screens/ScanQRCodeModal';

export type RootStackParamList = {
  'Doc Lens': undefined;
  'Manual Connection': undefined;
  'Send Text': { text: string };
  'Connect via QR-Code': undefined
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

function RootStackNavigator(): React.JSX.Element {
  return (
    <RootStack.Navigator>
        <RootStack.Group>
          <RootStack.Screen name="Doc Lens" component={MainTabBar}  />
        </RootStack.Group>
        <RootStack.Group screenOptions={{ presentation: 'modal' }}>
        <RootStack.Screen name="Manual Connection" component={ManualConnectionModal} />
        <RootStack.Screen name="Send Text" component={SendTextModal} />
        <RootStack.Screen name="Connect via QR-Code" component={ScanQRCodeModal} />
      </RootStack.Group>
      </RootStack.Navigator>
  );
}

function MainTabBar() {
  return(
    <TabBar screens={
      [{name: 'Home', component: HomeScreen, iconName: 'home'},
       {name: 'Settings', component: SettingsScreen, iconName: 'settings'},
      ]}
      initialRouteName="Settings"
    />
  );
}

export default RootStackNavigator;
