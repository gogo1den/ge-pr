import { useRef, useEffect, useCallback, useState } from 'react';
// @ts-ignore
import Globe from 'react-globe.gl';
import { useStore } from '../../store/useStore';
import { COUNTRY_COORDS } from '../../constants/countries';

const PANEL_WIDTH = 420;
const MOBILE_BREAKPOINT = 768;

interface GlobeViewProps {
  countriesGeoJson: { features: any[] } | null;
}

function getSize() {
  const mobile = window.innerWidth < MOBILE_BREAKPOINT;
  return { w: window.innerWidth - (mobile ? 0 : PANEL_WIDTH), h: window.innerHeight };
}

export default function GlobeView({ countriesGeoJson }: GlobeViewProps) {
  const globeRef = useRef<any>(null);
  const { plans, reviews, selectedCountryCode, hoveredCountryCode, sidebarHoverCode, globeFocusCoords, selectCountry, hoverCountry } = useStore();

  const [size, setSize] = useState(getSize);

  useEffect(() => {
    const onResize = () => setSize(getSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const visitedCodes = new Set(reviews.map(r => r.country_code));
  const plannedCodes = new Set(plans.map(p => p.country_code));

  // Setup controls after mount
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.minDistance = 150;
    controls.maxDistance = 800;
  }, []);

  // Focus globe on explicit coords (country or city level)
  useEffect(() => {
    if (!globeFocusCoords || !globeRef.current) return;
    globeRef.current.controls().autoRotate = false;
    globeRef.current.pointOfView(globeFocusCoords, 600);
  }, [globeFocusCoords]);

  // Resume auto-rotate when all hover clears and nothing selected
  useEffect(() => {
    if (sidebarHoverCode === null && globeFocusCoords === null && selectedCountryCode === null && globeRef.current) {
      globeRef.current.controls().autoRotate = true;
    }
  }, [sidebarHoverCode, globeFocusCoords, selectedCountryCode]);

  const getCapColor = useCallback((d: any) => {
    const code = d.properties?.ISO_A2;
    if (!code || code === '-99') return 'rgba(80, 90, 110, 0.2)';
    if (code === selectedCountryCode) return 'rgba(255, 255, 255, 0.95)';
    if (code === sidebarHoverCode) return 'rgba(255, 220, 100, 0.85)';
    if (code === hoveredCountryCode) return 'rgba(255, 255, 255, 0.7)';
    if (visitedCodes.has(code)) return 'rgba(251, 191, 36, 0.8)';
    if (plannedCodes.has(code)) return 'rgba(96, 165, 250, 0.8)';
    return 'rgba(80, 90, 110, 0.15)';
  }, [selectedCountryCode, hoveredCountryCode, sidebarHoverCode, visitedCodes, plannedCodes]);

  const getSideColor = useCallback((d: any) => {
    const code = d.properties?.ISO_A2;
    if (!code || code === '-99') return 'rgba(0,0,0,0)';
    if (visitedCodes.has(code)) return 'rgba(251, 191, 36, 0.3)';
    if (plannedCodes.has(code)) return 'rgba(96, 165, 250, 0.3)';
    return 'rgba(0,0,0,0)';
  }, [visitedCodes, plannedCodes]);

  const getStrokeColor = useCallback((d: any) => {
    const code = d.properties?.ISO_A2;
    if (code === selectedCountryCode || code === hoveredCountryCode || code === sidebarHoverCode) return 'rgba(255,255,255,0.6)';
    return 'rgba(255,255,255,0.06)';
  }, [selectedCountryCode, hoveredCountryCode, sidebarHoverCode]);

  const handleClick = useCallback((polygon: any) => {
    const code = polygon?.properties?.ISO_A2;
    const name = polygon?.properties?.ADMIN;
    if (code && code !== '-99') {
      selectCountry(code, name);
      if (globeRef.current?.controls()) {
        globeRef.current.controls().autoRotate = false;
      }
    }
  }, [selectCountry]);

  const handleHover = useCallback((polygon: any) => {
    const code = polygon?.properties?.ISO_A2;
    hoverCountry(code && code !== '-99' ? code : null);
    document.body.style.cursor = polygon ? 'pointer' : 'default';
  }, [hoverCountry]);

  const getLabel = useCallback((d: any) => {
    const code = d.properties?.ISO_A2;
    const name = d.properties?.ADMIN;
    const visitCount = reviews.filter(r => r.country_code === code).length;
    const planCount = plans.filter(p => p.country_code === code).length;

    let badge = '';
    if (visitCount > 0) {
      const label = visitCount > 1 ? `방문 ${visitCount}회` : '방문';
      badge = `<span style="background:#FBBF24;color:#000;padding:2px 7px;border-radius:4px;font-size:10px;font-weight:700;">${label}</span>`;
    } else if (planCount > 0) {
      const label = planCount > 1 ? `계획 ${planCount}건` : '계획';
      badge = `<span style="background:#60A5FA;color:#000;padding:2px 7px;border-radius:4px;font-size:10px;font-weight:700;">${label}</span>`;
    }

    return `
      <div style="
        background: rgba(10,15,30,0.9);
        color: white;
        padding: 8px 12px;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 600;
        border: 1px solid rgba(255,255,255,0.15);
        display: flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        backdrop-filter: blur(12px);
        box-shadow: 0 4px 20px rgba(0,0,0,0.4);
      ">
        ${name} ${badge}
      </div>
    `;
  }, [reviews, plans]);

  return (
    <Globe
      ref={globeRef}
      width={size.w}
      height={size.h}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
      backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
      polygonsData={countriesGeoJson?.features ?? []}
      polygonCapColor={getCapColor}
      polygonSideColor={getSideColor}
      polygonStrokeColor={getStrokeColor}
      polygonLabel={getLabel}
      onPolygonClick={handleClick}
      onPolygonHover={handleHover}
      polygonsTransitionDuration={200}
      atmosphereColor="rgba(80, 180, 255, 0.25)"
      atmosphereAltitude={0.15}
    />
  );
}
