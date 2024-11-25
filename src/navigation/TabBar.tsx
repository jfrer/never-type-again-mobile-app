import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import TabBarButton from '../components/base/TabBarButton';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Styles from '../utils/Styles';
import { Text } from 'react-native';

const Tab = createBottomTabNavigator();

type TabBarProps = {
  screens: {
    name: string,
    component: () => React.JSX.Element,
    iconName: string,
  }[]
}

function TabBar({screens}: TabBarProps) {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarButton: (props) => <TabBarButton {...props}/>,
        animation: 'shift'
    }}>
    { screens.map(screen => {
      return( 
        <Tab.Screen 
          options={
            { tabBarIcon: (props) => (
                <Icon 
                  name={screen.iconName} 
                  {...props}
                >
                </Icon>),
              tabBarActiveTintColor: Styles.Colors.primary,
              tabBarInactiveTintColor: Styles.Colors.gray
            }
          } 
          key={screen.name} 
          name={screen.name} 
          component={screen.component}
        />
      )
    })}
    </Tab.Navigator>
  );
}

export default TabBar;