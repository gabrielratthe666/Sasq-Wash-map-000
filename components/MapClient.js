"use client";

import React from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const iconCache = new Map();

function makeSvgPin(color = "#8b5cf6") {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="52" viewBox="0 0 36 52">
      <path d="M18 1C8.6 1 1 8.6 1 18c0 12.2 14.2 26.6 16.1 28.5a1.3 1.3 0 0 0 1.8 0C20.8 44.6 35 30.2 35 18 35 8.6 27.4 1 18 1Z" fill="${color}" stroke="rgba(255,255,255,0.92)" stroke-width="2"/>
      <circle cx="18" cy="18" r="6.5" fill="white" fill-opacity="0.95"/>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getPinIcon(color) {
  const safe = color || "#8b5cf6";
  if (!iconCache.has(safe)) {
    iconCache.set(safe, new L.Icon({
      iconUrl: makeSvgPin(safe),
      iconAnchor: [18, 48],
      popupAnchor: [0, -42],
      iconSize: [36, 52]
    }));
  }
  return iconCache.get(safe);
}

function getColorByStatus(item) {
  if (item.source === "search") return "#d1d5db";
  if (item.status === "Pas intéressé") return "#ef4444";
  if (item.status === "Suivi") return "#f59e0b";
  if (item.status === "Closé") return "#22c55e";
  if (item.status === "Test 7 jours") return "#8b5cf6";
  return item.pinColor || "#8b5cf6";
}

function Recenter({ center, zoom = 15 }) {
  const map = useMap();
  React.useEffect(() => {
    if (center?.length === 2) map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

function LocateButton({ onLocate }) {
  return (
    <div style={{ position: "absolute", right: 16, bottom: 16, zIndex: 1000 }}>
      <button onClick={onLocate} style={{ width: 52, height: 52, borderRadius: "50%", background: "#111827", color: "white", border: "1px solid rgba(255,255,255,0.2)", fontSize: 22, cursor: "pointer", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }} title="Me localiser">📍</button>
    </div>
  );
}

function PopupContent({ item, onChangeStatus, onSaveNote, onAddSearchResult, currentNote, setCurrentNote }) {
  return (
    <div style={{ minWidth: 240 }}>
      <strong>{item.name}</strong><br />
      <small>{item.address || "Adresse non disponible"}</small><br />
      {item.phone ? <small>{item.phone}</small> : null}
      <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
        <button onClick={() => item.phone && (window.location.href = `tel:${item.phone}`)}>📞 Appeler</button>
        <button onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`, "_blank")}>🧭 Itinéraire</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 10 }}>
        <button onClick={() => onChangeStatus(item.id, "Suivi")}>🟠 Suivi</button>
        <button onClick={() => onChangeStatus(item.id, "Closé")}>🟢 Closé</button>
        <button onClick={() => onChangeStatus(item.id, "Pas intéressé")}>🔴 Pas intéressé</button>
        <button onClick={() => onChangeStatus(item.id, "Test 7 jours")}>🟣 Test 7 jours</button>
      </div>
      <textarea value={currentNote} onChange={(e) => setCurrentNote(e.target.value)} placeholder="Ajouter une note..." style={{ width: "100%", minHeight: 70, marginTop: 10 }} />
      <button onClick={() => onSaveNote(item.id, currentNote)} style={{ width: "100%", marginTop: 6 }}>Sauvegarder note</button>
      {item.source === "search" ? <button onClick={() => onAddSearchResult(item.id)} style={{ width: "100%", marginTop: 8 }}>➕ Ajouter à mes pins</button> : null}
    </div>
  );
}

export default function MapClient({ businesses, center, userLocation, onLocate, onChangeStatus, onSaveNote, onAddSearchResult }) {
  const [noteDrafts, setNoteDrafts] = React.useState({});
  React.useEffect(() => {
    const next = {};
    businesses.forEach((b) => { next[b.id] = b.notes || ""; });
    setNoteDrafts(next);
  }, [businesses]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <MapContainer center={center} zoom={12} scrollWheelZoom style={{ width: "100%", height: "100%" }}>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Recenter center={center} />
        {businesses.map((item) => (
          <Marker key={item.id} position={[item.lat, item.lng]} icon={getPinIcon(getColorByStatus(item))}>
            <Popup>
              <PopupContent item={item} onChangeStatus={onChangeStatus} onSaveNote={onSaveNote} onAddSearchResult={onAddSearchResult} currentNote={noteDrafts[item.id] || ""} setCurrentNote={(value) => setNoteDrafts((prev) => ({ ...prev, [item.id]: value }))} />
            </Popup>
          </Marker>
        ))}
        {userLocation ? <CircleMarker center={[userLocation.lat, userLocation.lng]} radius={12} pathOptions={{ color: "#60a5fa", fillColor: "#2563eb", fillOpacity: 0.85 }}><Popup>Tu es ici</Popup></CircleMarker> : null}
      </MapContainer>
      <LocateButton onLocate={onLocate} />
    </div>
  );
}
