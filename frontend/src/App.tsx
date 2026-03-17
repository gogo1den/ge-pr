import { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { plansApi, reviewsApi } from './api/client';
import GlobeView from './components/Globe/GlobeView';
import RightPanel from './components/RightPanel/RightPanel';

const GEOJSON_URL =
  'https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson';

function App() {
  const { setPlans, setReviews } = useStore();
  const [countriesGeoJson, setCountriesGeoJson] = useState<{ features: any[] } | null>(null);

  useEffect(() => {
    plansApi.getAll().then(setPlans).catch(console.error);
    reviewsApi.getAll().then(setReviews).catch(console.error);
    fetch(GEOJSON_URL).then(r => r.json()).then(setCountriesGeoJson).catch(console.error);
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B1120]">
      {/* Globe — fills remaining width */}
      <div className="flex-1 relative overflow-hidden">
        <GlobeView countriesGeoJson={countriesGeoJson} />

        {/* Legend overlay */}
        <div className="absolute bottom-20 left-4 md:bottom-8 md:left-8 bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl px-4 py-3 md:px-5 md:py-4 pointer-events-none">
          <p className="text-xs text-gray-500 mb-3 font-medium">나라를 클릭해 여행을 기록하세요</p>
          <div className="space-y-2">
            <LegendItem color="bg-amber-400" shadow="shadow-[0_0_8px_rgba(251,191,36,0.5)]" label="방문한 나라" />
            <LegendItem color="bg-blue-400" shadow="shadow-[0_0_8px_rgba(96,165,250,0.5)]" label="계획 중인 나라" />
            <LegendItem color="bg-gray-600" shadow="" label="미방문 나라" />
          </div>
        </div>
      </div>

      {/* Right panel — fixed 420px */}
      <RightPanel />
    </div>
  );
}

function LegendItem({ color, shadow, label }: { color: string; shadow: string; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={`w-3 h-3 rounded-full ${color} ${shadow}`} />
      <span className="text-sm text-gray-300">{label}</span>
    </div>
  );
}

export default App;
