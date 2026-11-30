import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Point } from 'ol/geom';
import Feature from 'ol/Feature';
import { Circle as CircleStyle, Fill, Stroke, Style, Text } from 'ol/style';
import { fromLonLat } from 'ol/proj';
import { boundingExtent } from 'ol/extent';
import { defaults as defaultControls, Attribution, Zoom } from 'ol/control';
import { defaults as defaultInteractions } from 'ol/interaction/defaults';
import '../styles/map.css';

const INDIA = fromLonLat([79.3, 20.4]);

const toRad = (v) => (v * Math.PI) / 180;
const distKm = ([lo1, la1], [lo2, la2]) => {
  const h = Math.sin(toRad(la2 - la1) / 2) ** 2 + Math.cos(toRad(la1)) * Math.cos(toRad(la2)) * Math.sin(toRad(lo2 - lo1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};
/** Group places that are close together, so a far-away place (e.g. New Jersey) does not shrink the whole map to a world view. */
function clusters(places, thresholdKm = 1500) {
  const groups = [];
  places.forEach((p) => {
    const g = groups.find((grp) => grp.some((q) => distKm(p.lonLat, q.lonLat) < thresholdKm));
    if (g) g.push(p); else groups.push([p]);
  });
  return groups;
}

function markerStyle(count, selected) {
  return new Style({
    image: new CircleStyle({
      radius: selected ? 20 : 15,
      fill: new Fill({ color: selected ? '#963449' : '#1f3a2e' }),
      stroke: new Stroke({ color: selected ? '#f6c35f' : '#f6f1e6', width: selected ? 4 : 3 }),
    }),
    text: new Text({ text: String(count), fill: new Fill({ color: '#f6f1e6' }), font: '700 13px Manrope Variable, system-ui, sans-serif' }),
    zIndex: selected ? 10 : 1,
  });
}

/** Map of places. `places`: [{key, lonLat, count}]. `user`: [lon,lat] | null. */
export default function MapView({ places, selectedKey, onSelect, user }) {
  const el = useRef(null);
  const state = useRef({});

  useEffect(() => {
    const source = new VectorSource();
    const userSource = new VectorSource();
    const map = new Map({
      target: el.current,
      controls: defaultControls({ zoom: false, rotate: false, attribution: false }).extend([new Zoom(), new Attribution({ collapsible: true, collapsed: true })]),
      interactions: defaultInteractions({ mouseWheelZoom: false }),
      layers: [
        new TileLayer({ source: new OSM(), className: 'warm-tiles' }),
        new VectorLayer({ source }),
        new VectorLayer({ source: userSource, zIndex: 20 }),
      ],
      view: new View({ center: INDIA, zoom: 6, maxZoom: 16 }),
    });
    map.on('click', (e) => {
      const f = map.forEachFeatureAtPixel(e.pixel, (feat) => feat, { layerFilter: (l) => l.getSource() === source, hitTolerance: 6 });
      if (f) onSelectRef.current(f.get('key'));
    });
    map.on('pointermove', (e) => {
      const hit = map.hasFeatureAtPixel(e.pixel, { layerFilter: (l) => l.getSource() === source, hitTolerance: 6 });
      map.getTargetElement().style.cursor = hit ? 'pointer' : '';
    });
    // Mouse wheel zoom only with ctrl/cmd so the page still scrolls
    const wheel = (ev) => {
      if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); const v = map.getView(); v.animate({ zoom: v.getZoom() + (ev.deltaY < 0 ? 0.6 : -0.6), duration: 120 }); }
    };
    el.current.addEventListener('wheel', wheel, { passive: false });
    state.current = { map, source, userSource };
    const node = el.current;
    return () => { node.removeEventListener('wheel', wheel); map.setTarget(undefined); map.dispose(); };
  }, []);

  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    const { source, map, userSource } = state.current;
    source.clear();
    userSource.clear();
    places.forEach((p) => {
      const f = new Feature({ geometry: new Point(fromLonLat(p.lonLat)), key: p.key });
      f.setStyle(markerStyle(p.count, p.key === selectedKey));
      source.addFeature(f);
    });
    if (user) {
      const u = new Feature({ geometry: new Point(fromLonLat(user)) });
      u.setStyle(new Style({ image: new CircleStyle({ radius: 8, fill: new Fill({ color: '#e2a23b' }), stroke: new Stroke({ color: '#15281f', width: 3 }) }) }));
      userSource.addFeature(u);
    }
    // Frame the largest group of nearby places (or, with a search, the group nearest the visitor).
    const groups = clusters(places);
    let focus = [];
    if (user && places.length) {
      const nearest = places.reduce((a, b) => (distKm(user, a.lonLat) <= distKm(user, b.lonLat) ? a : b));
      focus = groups.find((g) => g.includes(nearest)) || [];
    } else if (groups.length) {
      focus = groups.reduce((a, b) => (b.reduce((s, p) => s + p.count, 0) > a.reduce((s, p) => s + p.count, 0) ? b : a));
    }
    const coords = focus.map((p) => fromLonLat(p.lonLat));
    if (user) coords.push(fromLonLat(user));
    if (coords.length) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.getView().fit(boundingExtent(coords), { padding: [70, 70, 70, 70], maxZoom: 9, duration: reduce ? 0 : 600 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places, user]);

  useEffect(() => {
    const { map } = state.current;
    const sel = places.find((p) => p.key === selectedKey);
    if (!map || !sel) return;
    const view = map.getView();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = fromLonLat(sel.lonLat);
    const ext = view.calculateExtent(map.getSize());
    const visible = target[0] > ext[0] && target[0] < ext[2] && target[1] > ext[1] && target[1] < ext[3];
    if (!visible) view.animate({ center: target, zoom: Math.max(view.getZoom() || 6, 8), duration: reduce ? 0 : 700 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);

  useEffect(() => {
    const { source } = state.current;
    source?.getFeatures().forEach((f) => f.setStyle(markerStyle(places.find((p) => p.key === f.get('key'))?.count ?? 1, f.get('key') === selectedKey)));
  }, [selectedKey, places]);

  return <div ref={el} className="map" role="application" aria-label="Map of class locations. Use the list beside it for the same information." />;
}
