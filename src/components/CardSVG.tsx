import React from 'react';
import { Card, Rank, Suit } from '../utils/trucoEngine';

interface CardSVGProps {
  card?: Card;
  faceDown?: boolean;
  playable?: boolean;
  selected?: boolean;
  dimmed?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

const SUIT_PALETTE: Record<Suit, { primary: string; accent: string; soft: string }> = {
  espadas: { primary: '#1C2A35', accent: '#C68E28', soft: '#E4D8BE' },
  bastos: { primary: '#1E3F24', accent: '#C97B2A', soft: '#DCE8D5' },
  oros: { primary: '#754C10', accent: '#D49A2A', soft: '#EDE0BC' },
  copas: { primary: '#6E1B23', accent: '#362118', soft: '#EAD6CE' },
};

function getPipPositions(count: number): Array<[number, number, number?]> {
  // Returns [x, y, rotationDeg] inside the inner card area (x: 34..106, y: 46..154)
  switch (count) {
    case 2:
      return [
        [52, 100, -10],
        [88, 100, 10],
      ];
    case 3:
      return [
        [46, 86, -12],
        [70, 102, 0],
        [94, 118, 12],
      ];
    case 4:
      return [
        [50, 74, 0],
        [90, 74, 0],
        [50, 126, 0],
        [90, 126, 0],
      ];
    case 5:
      return [
        [48, 70, 0],
        [92, 70, 0],
        [70, 100, 0],
        [48, 130, 0],
        [92, 130, 0],
      ];
    case 6:
      return [
        [50, 68, 0],
        [90, 68, 0],
        [50, 100, 0],
        [90, 100, 0],
        [50, 132, 0],
        [90, 132, 0],
      ];
    case 7:
      return [
        [48, 66, 0],
        [92, 66, 0],
        [70, 84, 0],
        [48, 104, 0],
        [92, 104, 0],
        [48, 136, 0],
        [92, 136, 0],
      ];
    default:
      return [[70, 100, 0]];
  }
}

function MiniSuitIcon({ suit, x, y, scale = 1 }: { suit: Suit; x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {suit === 'espadas' && (
        <g transform="rotate(-30)">
          <rect x="-2.2" y="-7" width="4.4" height="10" rx="0.8" fill="#FBF8F1" stroke="#1C2A35" strokeWidth="0.9" />
          <rect x="-2.2" y="3" width="4.4" height="4.2" rx="0.5" fill="#C68E28" stroke="#1C2A35" strokeWidth="0.8" />
          <circle cx="0" cy="-7" r="1.4" fill="#D94E28" />
        </g>
      )}
      {suit === 'bastos' && (
        <g transform="rotate(24)">
          {/* Mini tapered joint */}
          <polygon points="-3.2,-6.5 3.2,-6.5 1.8,3.5 -1.8,3.5" fill="#EBD9B7" stroke="#1E3F24" strokeWidth="0.9" />
          <polygon points="-1.8,3.5 1.8,3.5 1.4,7.5 -1.4,7.5" fill="#BA8E52" stroke="#1E3F24" strokeWidth="0.8" />
          <line x1="-2.2" y1="-2" x2="2.2" y2="-2" stroke="#2E6B38" strokeWidth="1.2" />
          <circle cx="0" cy="-7.2" r="1.6" fill="#E65322" />
        </g>
      )}
      {suit === 'oros' && (
        <g>
          {/* Mini bar ashtray with notch and cigarette */}
          <ellipse cx="0" cy="1" rx="6.5" ry="5" fill="#B88224" stroke="#4D3208" strokeWidth="0.9" />
          <ellipse cx="0" cy="0.5" rx="4.2" ry="3" fill="#2A2420" stroke="#4D3208" strokeWidth="0.6" />
          <line x1="1" y1="-1" x2="6.5" y2="-4.5" stroke="#FFFDF8" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="0.8" cy="-0.8" r="1" fill="#E65322" />
        </g>
      )}
      {suit === 'copas' && (
        <g>
          {/* Mini stemmed wine glass */}
          <path d="M-4.8,-6.5 L4.8,-6.5 Q5,1 0,1.8 Q-5,1 -4.8,-6.5 Z" fill="#F8FBFE" stroke="#4A1219" strokeWidth="0.9" />
          <path d="M-4,-3 L4,-3 Q4,0.8 0,1.4 Q-4,0.8 -4,-3 Z" fill="#7D1826" />
          <line x1="0" y1="1.8" x2="0" y2="6.2" stroke="#4A1219" strokeWidth="1.2" />
          <line x1="-3.5" y1="6.4" x2="3.5" y2="6.4" stroke="#4A1219" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function CigarettePip({ x, y, rot = 0, scale = 1 }: { x: number; y: number; rot?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Filter */}
      <rect x="-4" y="5" width="8" height="11" rx="1.2" fill="#D09238" stroke="#241B14" strokeWidth="1.1" />
      <line x1="-4" y1="7.5" x2="4" y2="7.5" stroke="#8C5916" strokeWidth="0.8" />
      {/* Paper body */}
      <rect x="-4" y="-14" width="8" height="19" rx="0.8" fill="#FFFDF8" stroke="#241B14" strokeWidth="1.1" />
      <line x1="-2.2" y1="-9" x2="2.2" y2="-9" stroke="#D8CEBE" strokeWidth="0.6" />
      <line x1="-2.2" y1="-4" x2="2.2" y2="-4" stroke="#D8CEBE" strokeWidth="0.6" />
      {/* Ash & ember */}
      <rect x="-4" y="-16.5" width="8" height="2.8" rx="0.7" fill="#4D4844" stroke="#241B14" strokeWidth="0.9" />
      <path d="M-3.2,-16.5 Q0,-19 3.2,-16.5" fill="#E65322" />
      {/* Tiny wisp */}
      <path d="M0,-20 C3,-23 -2,-26 1,-29" fill="none" stroke="#6E7A82" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
    </g>
  );
}

function JointPip({ x, y, rot = 0, scale = 1 }: { x: number; y: number; rot?: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {/* Cardboard crutch / filter tip */}
      <polygon points="-2.3,8 2.3,8 1.9,16 -1.9,16" fill="#C79B5E" stroke="#1E3F24" strokeWidth="1.1" />
      <path d="M-1.4,10 L1.4,12 L-1.4,14" fill="none" stroke="#6E4D24" strokeWidth="0.7" />
      {/* Conical unbleached hemp rolling paper */}
      <polygon points="-4.8,-14 4.8,-14 2.3,8 -2.3,8" fill="#EFE0C1" stroke="#1E3F24" strokeWidth="1.1" />
      {/* Subtle cannabis herb band & leaf tint */}
      <polygon points="-3.6,-3 3.6,-3 3.2,0.5 -3.2,0.5" fill="#2E6B38" opacity="0.85" />
      <line x1="-3.8" y1="-8.5" x2="3.8" y2="-8.5" stroke="#D5C199" strokeWidth="0.7" />
      {/* Ash & lit cherry ember */}
      <polygon points="-4.8,-16.8 4.8,-16.8 4.8,-14 -4.8,-14" fill="#4B4843" stroke="#1E3F24" strokeWidth="0.9" />
      <path d="M-4,-16.8 Q0,-19.8 4,-16.8" fill="#E65322" />
      <circle cx="0" cy="-17.2" r="1.4" fill="#FFBE42" />
      {/* Aromatic smoke wisp */}
      <path d="M0,-21 C4,-24 -3,-27 1.5,-30" fill="none" stroke="#4F7A56" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

function AshtrayPip({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* 3D Bar Ashtray Base & Rim */}
      <ellipse cx="0" cy="3" rx="15" ry="10.5" fill="#9A6818" stroke="#452B06" strokeWidth="1.2" />
      <ellipse cx="0" cy="0" rx="15" ry="10" fill="#D8A138" stroke="#452B06" strokeWidth="1.2" />
      {/* Deep dark ash bowl */}
      <ellipse cx="0" cy="0.5" rx="10.2" ry="6.5" fill="#231E1B" stroke="#5B3B09" strokeWidth="0.9" />
      {/* Cigarette notches on rim */}
      <rect x="-2" y="-10.5" width="4" height="3" rx="0.6" fill="#452B06" />
      <rect x="-2" y="7.2" width="4" height="3" rx="0.6" fill="#452B06" />
      <rect x="-15" y="-1.5" width="3.2" height="3" rx="0.6" fill="#452B06" />
      <rect x="11.8" y="-1.5" width="3.2" height="3" rx="0.6" fill="#452B06" />
      {/* Subtle ash pile inside */}
      <ellipse cx="-2" cy="1.5" rx="3.8" ry="1.8" fill="#5D5854" opacity="0.7" />
      {/* Resting lit cigarette in right notch */}
      <g transform="translate(8, -2) rotate(-28)">
        <rect x="1" y="-2.2" width="6.5" height="4.4" rx="0.8" fill="#C98A32" stroke="#241B14" strokeWidth="0.8" />
        <rect x="-8.5" y="-2.2" width="9.5" height="4.4" rx="0.6" fill="#FFFDF8" stroke="#241B14" strokeWidth="0.8" />
        <rect x="-10.5" y="-2.2" width="2.2" height="4.4" rx="0.5" fill="#4F4B47" />
        <circle cx="-10.5" cy="0" r="1.4" fill="#E65322" />
      </g>
    </g>
  );
}

function WineGlassPip({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Crystal wine bowl */}
      <path
        d="M-9,-14 L9,-14 C9.5,-2 5.5,3 0,3 C-5.5,3 -9.5,-2 -9,-14 Z"
        fill="#F4F8FB"
        stroke="#3D1218"
        strokeWidth="1.2"
      />
      {/* Deep Malbec red wine */}
      <path
        d="M-8,-6.5 L8,-6.5 C7.5,-0.5 4.2,2.2 0,2.2 C-4.2,2.2 -7.5,-0.5 -8,-6.5 Z"
        fill="#721623"
      />
      {/* Wine meniscus */}
      <ellipse cx="0" cy="-6.5" rx="8" ry="1.8" fill="#9A2434" stroke="#4F0E17" strokeWidth="0.6" />
      {/* Glass specular highlight */}
      <path d="M-5.5,-11.5 C-5.5,-6 -4.5,-2 -3,0" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      {/* Stem & base */}
      <line x1="0" y1="3" x2="0" y2="14" stroke="#3D1218" strokeWidth="1.8" />
      <ellipse cx="0" cy="14.5" rx="7" ry="2" fill="#E9EFF4" stroke="#3D1218" strokeWidth="1.1" />
    </g>
  );
}

function AceIllustration({ suit }: { suit: Suit }) {
  if (suit === 'espadas') {
    // El Ancho de Espadas: Heroic golden-banded porteño cigarette with swirling smoke & laurel
    return (
      <g transform="translate(70, 102)">
        {/* Fileteado laurel aura */}
        <ellipse cx="0" cy="0" rx="34" ry="48" fill="none" stroke="#C68E28" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.75" />
        <path d="M-26,30 C-36,12 -32,-18 -14,-34" fill="none" stroke="#C68E28" strokeWidth="2" strokeLinecap="round" />
        <path d="M26,30 C36,12 32,-18 14,-34" fill="none" stroke="#C68E28" strokeWidth="2" strokeLinecap="round" />
        {/* Smoke ribbons */}
        <path d="M0,-32 C-14,-44 14,-52 -4,-62" fill="none" stroke="#536878" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <path d="M5,-30 C18,-42 -6,-50 8,-60" fill="none" stroke="#7E919E" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        {/* Heroic Cigarette */}
        <g transform="rotate(14)">
          <rect x="-8" y="12" width="16" height="28" rx="2" fill="#D59A38" stroke="#1C2A35" strokeWidth="1.8" />
          <rect x="-8" y="10" width="16" height="4.5" fill="#F2D17B" stroke="#1C2A35" strokeWidth="1.2" />
          <rect x="-8" y="-28" width="16" height="39" rx="1.2" fill="#FFFDF8" stroke="#1C2A35" strokeWidth="1.8" />
          <line x1="-5" y1="-18" x2="5" y2="-18" stroke="#D5C8B4" strokeWidth="1" />
          <line x1="-5" y1="-8" x2="5" y2="-8" stroke="#D5C8B4" strokeWidth="1" />
          <line x1="-5" y1="2" x2="5" y2="2" stroke="#D5C8B4" strokeWidth="1" />
          {/* Glowing ember */}
          <rect x="-8" y="-33" width="16" height="5.5" rx="1.2" fill="#46423F" stroke="#1C2A35" strokeWidth="1.4" />
          <path d="M-6.5,-33 Q0,-38 6.5,-33" fill="#EA5822" />
          <circle cx="0" cy="-34" r="2.2" fill="#FFBE42" />
        </g>
        <text x="0" y="54" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1C2A35" letterSpacing="1.5">
          EL ANCHO
        </text>
      </g>
    );
  }

  if (suit === 'bastos') {
    // El Ancho de Bastos: Heroic hand-rolled marijuana joint framed by a stylized cannabis leaf crest
    return (
      <g transform="translate(70, 102)">
        <ellipse cx="0" cy="0" rx="34" ry="48" fill="none" stroke="#2E6B38" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.75" />
        {/* Stylized symmetrical cannabis leaf silhouette behind */}
        <g transform="translate(0, 4)" opacity="0.88">
          <path d="M0,-38 C4,-24 4,-10 0,6 C-4,-10 -4,-24 0,-38 Z" fill="#2E6B38" stroke="#18341D" strokeWidth="1" />
          <path d="M0,6 C10,-16 20,-24 27,-24 C21,-13 12,-2 0,6 Z" fill="#377B42" stroke="#18341D" strokeWidth="1" />
          <path d="M0,6 C-10,-16 -20,-24 -27,-24 C-21,-13 -12,-2 0,6 Z" fill="#377B42" stroke="#18341D" strokeWidth="1" />
          <path d="M0,8 C13,-4 25,-6 32,-3 C24,4 12,8 0,8 Z" fill="#2E6B38" stroke="#18341D" strokeWidth="1" />
          <path d="M0,8 C-13,-4 -25,-6 -32,-3 C-24,4 -12,8 0,8 Z" fill="#2E6B38" stroke="#18341D" strokeWidth="1" />
          <path d="M0,10 C10,9 18,13 22,18 C14,17 6,14 0,10 Z" fill="#24572D" stroke="#18341D" strokeWidth="0.9" />
          <path d="M0,10 C-10,9 -18,13 -22,18 C-14,17 -6,14 0,10 Z" fill="#24572D" stroke="#18341D" strokeWidth="0.9" />
          <line x1="0" y1="8" x2="0" y2="24" stroke="#18341D" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Swirling aromatic smoke */}
        <path d="M-2,-34 C-16,-44 12,-52 -5,-62" fill="none" stroke="#4D7E55" strokeWidth="2.1" strokeLinecap="round" opacity="0.7" />
        <path d="M6,-32 C18,-42 -6,-50 9,-59" fill="none" stroke="#6B9B73" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />

        {/* Heroic Conical Joint */}
        <g transform="rotate(-16)">
          <polygon points="-4.5,14 4.5,14 3.6,34 -3.6,34" fill="#C49658" stroke="#18341D" strokeWidth="1.6" />
          <path d="M-2.8,19 L2.8,23 L-2.8,27 L2.8,31" fill="none" stroke="#6E4D24" strokeWidth="1.1" />
          <polygon points="-9.5,-28 9.5,-28 4.5,14 -4.5,14" fill="#F2E4C6" stroke="#18341D" strokeWidth="1.6" />
          {/* Gold & green rolling band */}
          <polygon points="-6.7,-3 6.7,-3 6.2,3 -6.2,3" fill="#2E6B38" stroke="#18341D" strokeWidth="0.9" />
          <line x1="-8" y1="-16" x2="8" y2="-16" stroke="#D7C39B" strokeWidth="1" />
          {/* Glowing ember */}
          <polygon points="-9.5,-33 9.5,-33 9.5,-28 -9.5,-28" fill="#46433E" stroke="#18341D" strokeWidth="1.3" />
          <path d="M-8,-33 Q0,-39 8,-33" fill="#EA5822" />
          <circle cx="0" cy="-34" r="2.5" fill="#FFBE42" />
        </g>

        <text x="0" y="54" textAnchor="middle" fontSize="7.2" fontWeight="700" fill="#1E3F24" letterSpacing="1.2">
          BASTO MAYOR
        </text>
      </g>
    );
  }

  if (suit === 'oros') {
    // 1 de Oros: Grand ornate glass & brass bar cenicero with resting cigarette
    return (
      <g transform="translate(70, 102)">
        <ellipse cx="0" cy="-2" rx="34" ry="44" fill="none" stroke="#B88224" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
        {/* 3D Bar Ashtray Dish */}
        <ellipse cx="0" cy="8" rx="32" ry="20" fill="#8C5B12" stroke="#452B06" strokeWidth="1.8" />
        <ellipse cx="0" cy="1" rx="32" ry="19" fill="#DBA63D" stroke="#452B06" strokeWidth="1.8" />
        <ellipse cx="0" cy="1.5" rx="23" ry="13" fill="#211C19" stroke="#5B3B09" strokeWidth="1.3" />
        {/* 4 Notches */}
        <rect x="-4" y="-19" width="8" height="5.5" rx="1" fill="#452B06" />
        <rect x="-4" y="15.5" width="8" height="5.5" rx="1" fill="#452B06" />
        <rect x="-32" y="-2.5" width="5.5" height="6" rx="1" fill="#452B06" />
        <rect x="26.5" y="-2.5" width="5.5" height="6" rx="1" fill="#452B06" />
        {/* Ash & embers inside bowl */}
        <ellipse cx="-4" cy="4" rx="8" ry="3.6" fill="#59534E" opacity="0.75" />
        {/* Smoke wisp */}
        <path d="M-12,-4 C-18,-18 -4,-26 -14,-38" fill="none" stroke="#6B7780" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        {/* Resting cigarette */}
        <g transform="translate(10, -4) rotate(-26)">
          <rect x="3" y="-4" width="13" height="8" rx="1.2" fill="#D09238" stroke="#241B14" strokeWidth="1.2" />
          <rect x="-18" y="-4" width="21" height="8" rx="0.8" fill="#FFFDF8" stroke="#241B14" strokeWidth="1.2" />
          <rect x="-22" y="-4" width="4.5" height="8" rx="0.8" fill="#4E4A46" stroke="#241B14" strokeWidth="1" />
          <circle cx="-22" cy="0" r="2.5" fill="#EA5822" />
        </g>
        <text x="0" y="46" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#754C10" letterSpacing="1.3">
          CENICERO
        </text>
      </g>
    );
  }

  // 1 de Copas: Heroic crystal Malbec wine goblet
  return (
    <g transform="translate(70, 102)">
      <ellipse cx="0" cy="-2" rx="34" ry="46" fill="none" stroke="#6E1B23" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
      {/* Crystal Bowl */}
      <path
        d="M-21,-34 L21,-34 C22,-4 12,8 0,8 C-12,8 -22,-4 -21,-34 Z"
        fill="#F4F8FB"
        stroke="#3D1218"
        strokeWidth="2"
      />
      {/* Rich Argentine Malbec Wine */}
      <path
        d="M-19,-15 L19,-15 C18,0 10,6.2 0,6.2 C-10,6.2 -18,0 -19,-15 Z"
        fill="#6E1421"
      />
      <ellipse cx="0" cy="-15" rx="19" ry="4" fill="#9A2232" stroke="#4C0D16" strokeWidth="1" />
      {/* Glass Specular Reflections */}
      <path d="M-13,-28 C-13,-14 -11,-4 -7,1" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      <path d="M13,-27 C13,-21 12.5,-17 12,-14" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      {/* Slender Stem & Foot */}
      <line x1="0" y1="8" x2="0" y2="32" stroke="#3D1218" strokeWidth="3.2" />
      <ellipse cx="0" cy="33" rx="16" ry="4.5" fill="#E6EDF2" stroke="#3D1218" strokeWidth="1.8" />
      <text x="0" y="52" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#6E1B23" letterSpacing="1.3">
        VINO TINTO
      </text>
    </g>
  );
}

function CourtFigure({ suit, rank }: { suit: Suit; rank: 10 | 11 | 12 }) {
  const pal = SUIT_PALETTE[suit];
  const roleLabel = rank === 10 ? 'SOTA' : rank === 11 ? 'CABALLO' : 'REY';

  return (
    <g transform="translate(70, 100)">
      {/* Ornamental double frame */}
      <rect x="-32" y="-44" width="64" height="88" rx="6" fill={pal.soft} stroke={pal.primary} strokeWidth="1.6" />
      <rect x="-28" y="-40" width="56" height="80" rx="4" fill="none" stroke={pal.accent} strokeWidth="1" />

      {/* Character bust */}
      {/* Shoulders / Suit jacket */}
      <path d="M-24,36 C-24,14 -14,6 0,6 C14,6 24,14 24,36 Z" fill={pal.primary} />
      {/* Shirt V & bow tie / scarf */}
      <polygon points="-7,7 7,7 0,24" fill="#FFFDF8" />
      {rank === 10 && <path d="M-6,11 L6,15 L6,11 L-6,15 Z" fill={pal.accent} />}
      {rank === 11 && <path d="M-9,10 Q0,18 9,10 L6,23 L-6,23 Z" fill={pal.accent} />}
      {rank === 12 && <polygon points="-4,10 4,10 2,26 -2,26" fill={pal.accent} />}

      {/* Head */}
      <circle cx="0" cy="-10" r="13" fill="#E9C7A3" stroke="#2D1E16" strokeWidth="1.4" />
      {/* Eyes & Mustache */}
      <circle cx="-4.5" cy="-12" r="1.4" fill="#2D1E16" />
      <circle cx="4.5" cy="-12" r="1.4" fill="#2D1E16" />
      <path d="M-6,-5 Q0,-8 6,-5" fill="none" stroke="#2D1E16" strokeWidth="2" strokeLinecap="round" />

      {/* Hat according to rank */}
      {rank === 10 && (
        // Porteño boina / newsboy cap
        <path d="M-14,-18 C-14,-29 12,-31 15,-18 Z" fill={pal.primary} stroke="#2D1E16" strokeWidth="1.2" />
      )}
      {rank === 11 && (
        // Tango fedora
        <g>
          <path d="M-18,-18 L18,-18" stroke={pal.primary} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M-11,-19 L-8,-32 L8,-32 L11,-19 Z" fill={pal.primary} stroke="#2D1E16" strokeWidth="1.2" />
          <line x1="-10" y1="-22" x2="10" y2="-22" stroke={pal.accent} strokeWidth="2.2" />
        </g>
      )}
      {rank === 12 && (
        // Crowned bar boss brimmed hat
        <g>
          <path d="M-20,-18 L20,-18" stroke="#2D1E16" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M-12,-19 L-9,-32 L9,-32 L12,-19 Z" fill="#2D1E16" />
          <polygon points="-9,-32 -6,-39 0,-34 6,-39 9,-32" fill="#D49A2A" stroke="#2D1E16" strokeWidth="1" />
        </g>
      )}

      {/* Suit signature prop in hand/mouth */}
      {suit === 'espadas' && <CigarettePip x={16} y={6} rot={42} scale={0.72} />}
      {suit === 'bastos' && <JointPip x={17} y={7} rot={38} scale={0.74} />}
      {suit === 'oros' && <AshtrayPip x={17} y={20} scale={0.62} />}
      {suit === 'copas' && <WineGlassPip x={17} y={19} scale={0.68} />}

      <text x="0" y="34" textAnchor="middle" fontSize="7" fontWeight="700" fill="#FFFDF8" letterSpacing="1.2">
        {roleLabel}
      </text>
    </g>
  );
}

function CardArtwork({ suit, rank }: { suit: Suit; rank: Rank }) {
  if (rank === 1) {
    return <AceIllustration suit={suit} />;
  }
  if (rank === 10 || rank === 11 || rank === 12) {
    return <CourtFigure suit={suit} rank={rank} />;
  }

  const pips = getPipPositions(rank);
  const scale = rank >= 6 ? 0.72 : rank >= 4 ? 0.82 : 0.92;

  return (
    <g>
      {pips.map(([px, py, rot = 0], idx) => {
        if (suit === 'espadas') return <CigarettePip key={idx} x={px} y={py} rot={rot} scale={scale} />;
        if (suit === 'bastos') return <JointPip key={idx} x={px} y={py} rot={rot} scale={scale} />;
        if (suit === 'oros') return <AshtrayPip key={idx} x={px} y={py} scale={scale * 0.85} />;
        return <WineGlassPip key={idx} x={px} y={py} scale={scale * 0.88} />;
      })}
    </g>
  );
}

export const CardSVG: React.FC<CardSVGProps> = ({
  card,
  faceDown = false,
  playable = false,
  selected = false,
  dimmed = false,
  size = 'md',
  className = '',
  onClick,
  ariaLabel,
}) => {
  const sizeClasses =
    size === 'sm'
      ? 'w-[66px] h-[94px] sm:w-[78px] sm:h-[112px]'
      : size === 'lg'
        ? 'w-[104px] h-[148px] sm:w-[126px] sm:h-[180px]'
        : 'w-[84px] h-[120px] sm:w-[104px] sm:h-[148px]';

  const interactiveClasses = onClick
    ? playable
      ? 'cursor-pointer hover:-translate-y-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B26] active:scale-95'
      : 'cursor-not-allowed'
    : '';

  const Wrapper = onClick ? 'button' : 'div';
  const pal = card ? SUIT_PALETTE[card.suit] : SUIT_PALETTE.espadas;

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      disabled={onClick ? !playable : undefined}
      aria-label={ariaLabel}
      className={`relative select-none rounded-xl transition-transform duration-200 ease-out ${sizeClasses} ${interactiveClasses} ${
        selected ? '-translate-y-3 ring-2 ring-[#D99B26]' : ''
      } ${dimmed ? 'opacity-65' : 'opacity-100'} ${className}`}
      style={{
        filter: playable
          ? 'drop-shadow(0 10px 16px rgba(0, 0, 0, 0.52))'
          : 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.42))',
      }}
    >
      <svg viewBox="0 0 140 200" className="w-full h-full rounded-xl overflow-hidden">
        {faceDown || !card ? (
          <g>
            {/* Card back: Burgundy & gold porteño fileteado */}
            <rect x="0" y="0" width="140" height="200" rx="11" fill="#F2E6D0" />
            <rect x="6" y="6" width="128" height="188" rx="8" fill="#5A171E" stroke="#C8932B" strokeWidth="2" />
            <rect x="13" y="13" width="114" height="174" rx="5" fill="none" stroke="#C8932B" strokeWidth="1" strokeDasharray="4 2" />
            {/* Diamond center motif */}
            <polygon points="70,32 108,100 70,168 32,100" fill="#441016" stroke="#D4A13B" strokeWidth="1.6" />
            <polygon points="70,52 94,100 70,148 46,100" fill="none" stroke="#D4A13B" strokeWidth="1" />
            <circle cx="70" cy="100" r="16" fill="#5A171E" stroke="#D4A13B" strokeWidth="1.5" />
            <circle cx="70" cy="100" r="6" fill="#D4A13B" />
            {/* Corner fileteado dots */}
            <circle cx="22" cy="22" r="3" fill="#D4A13B" />
            <circle cx="118" cy="22" r="3" fill="#D4A13B" />
            <circle cx="22" cy="178" r="3" fill="#D4A13B" />
            <circle cx="118" cy="178" r="3" fill="#D4A13B" />
          </g>
        ) : (
          <g>
            {/* Aged ivory cardstock */}
            <rect x="0" y="0" width="140" height="200" rx="11" fill="#F7EFE0" stroke="#C9B99B" strokeWidth="1.5" />
            {/* Outer vintage border */}
            <rect x="7" y="7" width="126" height="186" rx="7" fill="none" stroke={pal.primary} strokeWidth="1.4" opacity="0.85" />
            {/* Spanish deck notched inner frame (la pinta) */}
            <path
              d="M 28 13 L 112 13 M 28 187 L 112 187 M 13 38 L 13 162 M 127 38 L 127 162"
              stroke={pal.accent}
              strokeWidth="1"
              opacity="0.65"
            />
            {/* Fileteado corner flourishes */}
            <path d="M12,24 C12,14 22,12 28,15" fill="none" stroke={pal.accent} strokeWidth="1.3" />
            <path d="M128,24 C128,14 118,12 112,15" fill="none" stroke={pal.accent} strokeWidth="1.3" />
            <path d="M12,176 C12,186 22,188 28,185" fill="none" stroke={pal.accent} strokeWidth="1.3" />
            <path d="M128,176 C128,186 118,188 112,185" fill="none" stroke={pal.accent} strokeWidth="1.3" />

            {/* Top-left rank & suit */}
            <text
              x="21"
              y="30"
              textAnchor="middle"
              fontFamily="'Playfair Display', Georgia, serif"
              fontSize="20"
              fontWeight="800"
              fill={pal.primary}
            >
              {card.rank}
            </text>
            <MiniSuitIcon suit={card.suit} x={21} y={42} scale={0.9} />

            {/* Bottom-right inverted rank & suit */}
            <g transform="rotate(180 70 100)">
              <text
                x="21"
                y="30"
                textAnchor="middle"
                fontFamily="'Playfair Display', Georgia, serif"
                fontSize="20"
                fontWeight="800"
                fill={pal.primary}
              >
                {card.rank}
              </text>
              <MiniSuitIcon suit={card.suit} x={21} y={42} scale={0.9} />
            </g>

            {/* Center thematic artwork */}
            <CardArtwork suit={card.suit} rank={card.rank} />
          </g>
        )}
      </svg>

      {playable && (
        <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-[#D99B26]/55" />
      )}
    </Wrapper>
  );
};
