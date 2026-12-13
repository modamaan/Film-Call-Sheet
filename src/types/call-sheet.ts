export interface ShootDay {
  productionTitle: string;
  date: string; // YYYY-MM-DD
  location: string;
  generalCallTime: string; // HH:MM (24h)
}

export interface SceneItem {
  id: string;
  sceneNumber: string;
  description: string;
  time: string; // HH:MM (24h)
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  callTime: string; // HH:MM (24h)
}

export interface CallSheetData {
  shootDay: ShootDay;
  scenes: SceneItem[];
  cast: CastMember[];
}

export type TimelineItem =
  | {
      kind: "general";
      id: string;
      time: string;
      title: string;
      subtitle: string;
    }
  | {
      kind: "cast";
      id: string;
      time: string;
      name: string;
      character: string;
    }
  | {
      kind: "scene";
      id: string;
      time: string;
      sceneNumber: string;
      description: string;
    };
