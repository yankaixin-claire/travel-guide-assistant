"use client";

import { useEffect, useRef } from "react";
import type { TravelGuide } from "@/types/guide";
import { getAmapScriptUrl } from "@/lib/amap";

// 高德地图 AMap 类型声明
interface AmapMarker {
  setMap: (map: unknown) => void;
  on: (event: string, callback: () => void) => void;
}

interface AmapInfoWindow {
  open: (map: unknown, marker: AmapMarker) => void;
}

interface AmapMap {
  setFitView: (positions: unknown[]) => void;
}

declare global {
  interface Window {
    AMap: {
      Map: new (el: HTMLElement, opts: Record<string, unknown>) => AmapMap;
      Marker: new (opts: Record<string, unknown>) => AmapMarker;
      InfoWindow: new (opts: Record<string, unknown>) => AmapInfoWindow;
      LngLat: new (lng: number, lat: number) => { lng: number; lat: number };
      Pixel: new (x: number, y: number) => { x: number; y: number };
    } | undefined;
    _AMapSecurityConfig?: { securityJsCode: string };
  }
}

export default function MapOverview({ guide }: { guide: TravelGuide }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    if (typeof window === "undefined") return;

    // 动态加载高德地图 JS SDK
    const script = document.createElement("script");
    script.src = getAmapScriptUrl();
    script.async = true;
    script.onload = initMap;
    script.onerror = () => {
      // 高德地图加载失败时显示占位
      if (mapRef.current) {
        mapRef.current.innerHTML =
          '<div class="flex items-center justify-center h-full text-gray-400"><p>🗺️ 地图加载需要配置高德 API Key</p></div>';
      }
    };
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [guide.id]);

  function initMap() {
    const AMapModule = window.AMap;
    if (!mapRef.current || !AMapModule) return;

    try {
      const map = new AMapModule.Map(mapRef.current, {
        zoom: 12,
        center: [120.155, 30.274], // 默认坐标
        mapStyle: "amap://styles/light",
      });

      const markers: Array<{
        position: [number, number];
        title: string;
        type: string;
      }> = [];

      guide.places.forEach((place) => {
        if (place.poi?.location) {
          const [lng, lat] = place.poi.location.split(",").map(Number);
          if (!isNaN(lng) && !isNaN(lat)) {
            markers.push({
              position: [lng, lat],
              title: place.name,
              type: place.type,
            });
          }
        }
      });

      // 添加标记
      markers.forEach((m, i) => {
        const content = document.createElement("div");
        content.className =
          "flex items-center justify-center w-8 h-8 rounded-full text-sm shadow-lg border-2 border-white font-bold";
        content.style.backgroundColor =
          m.type === "spot" ? "#16a34a" : "#f97316";
        content.style.color = "white";
        content.textContent = String(i + 1);

        const marker = new AMapModule.Marker({
          position: new AMapModule.LngLat(m.position[0], m.position[1]),
          content: content,
          offset: new AMapModule.Pixel(-16, -16),
          title: m.title,
        });

        marker.setMap(map);

        // 点击弹窗
        marker.on("click", () => {
          const info = new AMapModule.InfoWindow({
            content: `<div style="padding:8px 12px;font-size:14px;"><strong>${m.title}</strong></div>`,
            offset: new AMapModule.Pixel(0, -40),
          });
          info.open(map, marker);
        });
      });

      // 自动适配视野
      if (markers.length > 0) {
        map.setFitView(
          markers.map(
            (m) => new AMapModule.LngLat(m.position[0], m.position[1])
          )
        );
      }
    } catch {
      // 地图初始化失败
    }
  }

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-primary-100">
      <div className="p-4 border-b border-primary-50">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          🗺️ 地点总览
          <span className="text-sm font-normal text-gray-400">
            （{guide.places.filter((p) => p.poi?.location).length} 个地点）
          </span>
        </h3>
      </div>

      {/* 地点编号说明 */}
      <div className="px-4 py-2 flex flex-wrap gap-3 text-xs text-gray-500">
        {guide.places
          .filter((p) => p.poi?.location)
          .map((p, i) => (
            <span key={p.id} className="flex items-center gap-1">
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-white text-[10px] font-bold"
                style={{
                  backgroundColor:
                    p.type === "spot" ? "#16a34a" : "#f97316",
                }}
              >
                {i + 1}
              </span>
              {p.name}
            </span>
          ))}
      </div>

      <div ref={mapRef} className="w-full h-72 sm:h-96" />
    </div>
  );
}
