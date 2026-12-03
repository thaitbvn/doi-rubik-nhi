import { ProgressProvider } from './app/ProgressContext';
import { useRoute } from './app/router';
import { MATCHES } from './content/matches';
import DanceScreen from './screens/DanceScreen';
import HomeScreen from './screens/HomeScreen';
import LessonScreen from './screens/LessonScreen';
import MapScreen from './screens/MapScreen';
import ParentScreen from './screens/ParentScreen';
import RescueScreen from './screens/RescueScreen';
import RewardsScreen from './screens/RewardsScreen';

function Screen() {
  const route = useRoute();
  switch (route.name) {
    case 'map':
      return <MapScreen />;
    case 'parent':
      return <ParentScreen />;
    case 'rewards':
      return <RewardsScreen />;
    case 'rescue':
      return <RescueScreen />;
    case 'lesson': {
      const spec = MATCHES.find(m => m.id === route.match)?.lessons[route.lesson];
      const Lesson = spec?.kind === 'dance' ? DanceScreen : LessonScreen;
      return <Lesson key={`${route.match}-${route.lesson}`} match={route.match} lesson={route.lesson} />;
    }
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
