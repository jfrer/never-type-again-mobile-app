import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ManualConnectionModal from '../screens/ManualConnectionModal';
import SettingsScreen from '../screens/SettingsScreen';
import TabBar from './TabBar';
import SendTextModal from '../screens/SendTextModal';
import ScanQRCodeModal from '../screens/ScanQRCodeModal';
import SelectTextAreaModal from '../screens/SelectTextAreaModal';

export type RootStackParamList = {
  'doc.lens': undefined;
  'Manual Connection': undefined;
  'Send Text': { text: string };
  'Connect via QR-Code': undefined;
  'Select the Text Area': undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

function RootStackNavigator(): React.JSX.Element {
  return (
    <RootStack.Navigator>
      <RootStack.Group>
        <RootStack.Screen name="doc.lens" component={MainTabBar} options={{ orientation: 'portrait' }}/>
      </RootStack.Group>
        <RootStack.Group screenOptions={{ presentation: 'modal',  orientation: 'portrait' }}>
        <RootStack.Screen name="Manual Connection" component={ManualConnectionModal} />
        <RootStack.Screen name="Send Text" component={SendTextModal} />
        <RootStack.Screen name="Connect via QR-Code" component={ScanQRCodeModal} />
        <RootStack.Screen name="Select the Text Area" component={SelectTextAreaModal}/>
      </RootStack.Group>
    </RootStack.Navigator>
  );
}

function MainTabBar() {
  return(
    <TabBar screens={
      [{name: 'Lens', component: HomeScreen, iconName: 'photo-camera', showBadge: false},
       {name: 'Settings', component: SettingsScreen, iconName: 'settings', showBadge: true},
      ]}
      initialRouteName="Settings"
    />
  );
}

export default RootStackNavigator;
