import { ProgressProvider } from './app/ProgressContext';
import { useRoute } from './app/router';
import HomeScreen from './screens/HomeScreen';
import LessonScreen from './screens/LessonScreen';
import MapScreen from './screens/MapScreen';
import ParentScreen from './screens/ParentScreen';
import RescueScreen from './screens/RescueScreen';

function Screen() {
  const route = useRoute();
  switch (route.name) {
    case 'map':
      return <MapScreen />;
    case 'parent':
      return <ParentScreen />;
    case 'rescue':
      return <RescueScreen />;
    case 'lesson':
      return <LessonScreen key={`${route.match}-${route.lesson}`} match={route.match} lesson={route.lesson} />;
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
