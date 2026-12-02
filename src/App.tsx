import { useRoute } from './app/router';
import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';

export default function App() {
  const route = useRoute();
  switch (route.name) {
    case 'map':
      return <MapScreen />;
    default:
      return <HomeScreen />;
  }
}
