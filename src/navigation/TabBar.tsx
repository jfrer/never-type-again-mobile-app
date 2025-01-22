import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TabBarButton from '../components/base/TabBarButton';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Styles from '../utils/Styles';
import { IconProps } from 'react-native-vector-icons/Icon';
import { useServer } from '../utils/ServerContext';
import { StyleProp, TextStyle } from 'react-native';

const Tab = createBottomTabNavigator();

type TabBarProps = {
  screens: {
    name: string,
    component: () => React.JSX.Element,
    iconName: string,
    showBadge: boolean,
  }[],
  initialRouteName: string,
}

function TabBar({screens, initialRouteName}: TabBarProps) {
  const serverInfo = useServer();
  function getBadgeString(): string {
    if (serverInfo.connected && !serverInfo.sessionExpired) {
      return '\u2713';
    }
    if (serverInfo.connected && serverInfo.sessionExpired) {
      return '!';
    }
    else {
      return '\u2715';
    }
  }
  function getBadgeStyle(): StyleProp<TextStyle> {
    if (serverInfo.connected && !serverInfo.sessionExpired) {
      return {
        color: 'white',
        backgroundColor: Styles.Colors.green,
      };
    }
    if (serverInfo.connected && serverInfo.sessionExpired) {
      return {
        color: 'white',
        backgroundColor: Styles.Colors.secondary,
      };
    }
    else {
      return {
        color: 'white',
        backgroundColor: Styles.Colors.red,
      };
    }
  }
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
              tabBarBadge: screen.showBadge ? getBadgeString() : undefined,
              tabBarBadgeStyle: getBadgeStyle(),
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
