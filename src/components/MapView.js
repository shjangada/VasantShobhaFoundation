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
    const coords = [];
    places.forEach((p) => {
      const f = new Feature({ geometry: new Point(fromLonLat(p.lonLat)), key: p.key });
      f.setStyle(markerStyle(p.count, p.key === selectedKey));
      source.addFeature(f);
      coords.push(fromLonLat(p.lonLat));
    });
    if (user) {
      const u = new Feature({ geometry: new Point(fromLonLat(user)) });
      u.setStyle(new Style({ image: new CircleStyle({ radius: 8, fill: new Fill({ color: '#e2a23b' }), stroke: new Stroke({ color: '#15281f', width: 3 }) }) }));
      userSource.addFeature(u);
      coords.push(fromLonLat(user));
    }
    if (coords.length) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.getView().fit(boundingExtent(coords), { padding: [70, 70, 70, 70], maxZoom: 9, duration: reduce ? 0 : 600 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [places, user]);

  useEffect(() => {
    const { source } = state.current;
    source?.getFeatures().forEach((f) => f.setStyle(markerStyle(places.find((p) => p.key === f.get('key'))?.count ?? 1, f.get('key') === selectedKey)));
  }, [selectedKey, places]);

  return <div ref={el} className="map" role="application" aria-label="Map of class locations. Use the list beside it for the same information." />;
}
