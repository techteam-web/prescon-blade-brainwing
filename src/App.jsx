import { AppStateProvider } from './app/AppState';
import { Stage } from './app/Stage';
import { BladeCurtain } from './components/BladeCurtain';
import { TopRail } from './components/TopRail';
import { ReraNote } from './components/ReraNote';
import { FullscreenGate } from './components/FullscreenGate';
import { KeyboardNav } from './app/KeyboardNav';
import { RouteSync } from './app/RouteSync';

// #frozen-layer holds everything the fullscreen gate blurs. The gate is its sibling,
// never a descendant — see FullscreenGate.jsx.
export default function App() {
  return (
    <AppStateProvider>
      <div id="frozen-layer" className="absolute inset-0 overflow-hidden">
        <Stage />
        <TopRail />
        <ReraNote />
        <BladeCurtain />
      </div>
      <FullscreenGate />
      <KeyboardNav />
      <RouteSync />
    </AppStateProvider>
  );
}
