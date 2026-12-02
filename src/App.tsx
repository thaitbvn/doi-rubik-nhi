import { ProgressProvider } from './app/ProgressContext';
import { useRoute } from './app/router';
import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';

function Screen() {
  const route = useRoute();
  switch (route.name) {
    case 'map':
      return <MapScreen />;
    default:
      return <HomeScreen />;
  }
}

export default function App() {
  return (
    <ProgressProvider>
      <Screen />
    </ProgressProvider>
  );
}
