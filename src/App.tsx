import { ProgressProvider } from './app/ProgressContext';
import { useRoute } from './app/router';
import HomeScreen from './screens/HomeScreen';
import LessonScreen from './screens/LessonScreen';
import MapScreen from './screens/MapScreen';

function Screen() {
  const route = useRoute();
  switch (route.name) {
    case 'map':
      return <MapScreen />;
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
