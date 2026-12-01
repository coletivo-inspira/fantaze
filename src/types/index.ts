export interface ThemePalette {
  bg: string;
  surface: string;
  ink: string;
  accent: string;
  accent2: string;
  gold: string;
}

export type SceneKind = 'ballroom' | 'garden' | 'tea';

export interface ThemeHighlight {
  title: string;
  description: string;
}

export interface ThemeMoment {
  time: string;
  title: string;
  description: string;
}

export interface MonthlyTheme {
  id: string;
  name: string;
  /** Texto curto exibido em chips e selos */
  badge: string;
  tagline: string;
  description: string;
  /** Datas ISO (yyyy-mm-dd), inclusivas */
  startsAt: string;
  endsAt: string;
  palette: ThemePalette;
  highlights: ThemeHighlight[];
  moments: ThemeMoment[];
  dressCode: string;
  playlist: string;
  scenes: { kind: SceneKind; title: string; caption: string }[];
  /** Cenário para fotos no salão (aparece também no tour 3D, ponto "Cantinho da foto") */
  photoSpot?: { title: string; description: string; props: string[] };
}

export type DishArtKind = 'plate' | 'tart' | 'cake' | 'macarons' | 'cup' | 'glass' | 'flute' | 'scones';
export type DishTag = 'assinatura' | 'vegetariano' | 'sem-alcool' | 'com-alcool' | 'chef';

export interface MenuItem {
  id: string;
  category: MenuCategoryId;
  name: string;
  description: string;
  price: number;
  art: DishArtKind;
  /** Cores usadas na ilustração do prato */
  colors: [string, string];
  tags: DishTag[];
}

export type MenuCategoryId = 'chef' | 'entradas' | 'pratos' | 'sobremesas' | 'bebidas';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  subtitle: string;
  /** frase de apresentação mostrada abaixo do título da seção */
  note?: string;
}

export interface UpcomingTheme {
  id: string;
  name: string;
  tagline: string;
  colors: [string, string];
  /** Contagem inicial de votos (a camada de serviço soma os votos reais) */
  seedVotes: number;
  icon: 'wand' | 'bolt' | 'rabbit' | 'ghost' | 'leaf' | 'ring' | 'sparkles';
}

export interface VoteTally {
  id: string;
  name: string;
  tagline: string;
  colors: [string, string];
  icon: UpcomingTheme['icon'];
  votes: number;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  seatsLeft: number;
}

export interface ReservationRequest {
  date: string;
  time: string;
  people: number;
  /** Tema ativo na data escolhida (ou 'a-definir') */
  themeId: string;
  experience: 'salao' | 'cha' | 'celebracao';
  name: string;
  phone: string;
  email: string;
  notes: string;
}

export interface PassportSlot {
  id: string;
  /** Tema ao qual o carimbo pertence (null = ainda não definido) */
  themeId: string | null;
  name: string;
  month: string;
  /** Código entregue pela equipe na visita; null enquanto o tema não existe */
  code: string | null;
  colors: [string, string];
}

export interface PassportReward {
  id: string;
  stampsRequired: number;
  title: string;
  description: string;
}

export interface PassportState {
  /** slotId -> data ISO em que foi carimbado */
  stamps: Record<string, string>;
  /** rewardId -> código do voucher */
  redeemed: Record<string, string>;
}

export type ClaimResult =
  | { ok: true; slot: PassportSlot }
  | { ok: false; reason: 'invalid' | 'already' | 'locked' };

export interface Reservation extends ReservationRequest {
  code: string;
  createdAt: string;
  status: 'pendente' | 'confirmada';
}
