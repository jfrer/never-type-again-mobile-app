import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TabBarButton from '../components/base/TabBarButton';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Styles from '../utils/Styles';
import { IconProps } from 'react-native-vector-icons/Icon';

const Tab = createBottomTabNavigator();

type TabBarProps = {
  screens: {
    name: string,
    component: () => React.JSX.Element,
    iconName: string,
  }[],
  initialRouteName: string,
}

function TabBar({screens, initialRouteName}: TabBarProps) {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarButton: (props) => TabBarButton({...props}),
        animation: 'shift',
    }}
    initialRouteName={initialRouteName}>
    { screens.map(screen => {
      return(
        <Tab.Screen
          options={
            { tabBarIcon: (props) => TabIcon({name: screen.iconName, ...props}),
              tabBarActiveTintColor: Styles.Colors.primary,
              tabBarInactiveTintColor: Styles.Colors.gray,
              headerShown: false,
            }
          }
          key={screen.name}
          name={screen.name}
          component={screen.component}
        />
      );
    })}
    </Tab.Navigator>
  );
}

function TabIcon (props: IconProps) {
  return (
    <Icon {...props} />
  );
}

export default TabBar;
