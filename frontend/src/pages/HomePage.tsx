import { useEffect, useState } from 'react';
import GlobeView from '../components/Globe/GlobeView';
import CountryPanel from '../components/Panel/CountryPanel';

const GEOJSON_URL =
  'https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson';

export default function HomePage() {
  const [countriesGeoJson, setCountriesGeoJson] = useState<{ features: any[] } | null>(null);
  const [geoError, setGeoError] = useState(false);

  useEffect(() => {
    fetch(GEOJSON_URL)
      .then(r => r.json())
      .then(setCountriesGeoJson)
      .catch(() => setGeoError(true));
  }, []);

  return (
    <div className="fixed inset-0 top-16 overflow-hidden">
      {/* Globe */}
      <div className="absolute inset-0 flex items-center justify-center">
        {geoError ? (
          <div className="text-gray-500 text-center">
            <p>지구본 데이터를 불러오지 못했습니다.</p>
            <p className="text-sm mt-1">인터넷 연결을 확인해 주세요.</p>
          </div>
        ) : (
          <GlobeView countriesGeoJson={countriesGeoJson} />
        )}
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 left-8 bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl px-5 py-4 pointer-events-none">
        <p className="text-xs text-gray-500 mb-3 font-medium">나라를 클릭해 여행을 기록하세요</p>
        <div className="space-y-2">
          <LegendItem color="bg-amber-400" shadow="shadow-[0_0_8px_rgba(251,191,36,0.5)]" label="방문한 나라" />
          <LegendItem color="bg-blue-400" shadow="shadow-[0_0_8px_rgba(96,165,250,0.5)]" label="계획 중인 나라" />
          <LegendItem color="bg-gray-600" shadow="" label="미방문 나라" />
        </div>
      </div>

      {/* Country Panel */}
      <CountryPanel />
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
