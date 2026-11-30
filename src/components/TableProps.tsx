import React from 'react';
import { BotPersonaId } from '../utils/trucoAI';

export const AshtrayProp: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`pointer-events-none select-none relative w-24 h-24 sm:w-28 sm:h-28 ${className}`}
      aria-hidden="true"
    >
      {/* Rising CSS Smoke Wisps */}
      <svg
        viewBox="0 0 120 130"
        className="absolute -top-14 left-0 w-full h-32 overflow-visible"
      >
        <path
          d="M 76 92 C 70 76, 86 64, 74 44 C 66 32, 82 18, 72 4"
          fill="none"
          stroke="rgba(232, 238, 240, 0.36)"
          strokeWidth="3.2"
          strokeLinecap="round"
          className="smoke-wisp-1"
        />
        <path
          d="M 79 90 C 88 74, 70 58, 82 38 C 90 25, 74 14, 84 2"
          fill="none"
          stroke="rgba(220, 228, 232, 0.28)"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="smoke-wisp-2"
        />
        <path
          d="M 74 91 C 66 78, 78 62, 69 48"
          fill="none"
          stroke="rgba(240, 242, 244, 0.25)"
          strokeWidth="2"
          strokeLinecap="round"
          className="smoke-wisp-3"
        />
      </svg>

      {/* Vintage Glass & Brass Bar Ashtray */}
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]">
        {/* Outer rim */}
        <circle cx="60" cy="64" r="42" fill="#3B2B1E" stroke="#B68736" strokeWidth="2.5" />
        <circle cx="60" cy="64" r="35" fill="#231912" stroke="#7A5A26" strokeWidth="1.2" />
        {/* Glass sheen inner bowl */}
        <circle cx="60" cy="64" r="28" fill="#18120E" />
        <path d="M 38 56 A 24 24 0 0 1 78 46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" strokeLinecap="round" />
        {/* 4 Notches */}
        <rect x="55" y="21" width="10" height="7" rx="1.5" fill="#1C140E" stroke="#9B7028" strokeWidth="1" />
        <rect x="55" y="100" width="10" height="7" rx="1.5" fill="#1C140E" stroke="#9B7028" strokeWidth="1" />
        <rect x="17" y="59" width="7" height="10" rx="1.5" fill="#1C140E" stroke="#9B7028" strokeWidth="1" />
        <rect x="96" y="59" width="7" height="10" rx="1.5" fill="#1C140E" stroke="#9B7028" strokeWidth="1" />

        {/* Resting lit cigarette */}
        <g transform="translate(68, 52) rotate(-32)">
          <rect x="-24" y="-4" width="15" height="8" rx="1.2" fill="#CE8E34" stroke="#1E140E" strokeWidth="1" />
          <rect x="-9" y="-4" width="32" height="8" rx="0.8" fill="#F6F1E5" stroke="#1E140E" strokeWidth="1" />
          <rect x="23" y="-4" width="6" height="8" rx="1" fill="#524C47" />
          <circle cx="29" cy="0" r="3" fill="#FF661A" className="ember-glow" />
        </g>
      </svg>
    </div>
  );
};

function MatchGroup({ count, sizeClass = 'w-7 h-7 sm:w-8 sm:h-8' }: { count: number; sizeClass?: string }) {
  // Renders 0..5 matchsticks in traditional Truco box tally (top, right, bottom, left, diagonal)
  return (
    <svg viewBox="0 0 36 36" className={sizeClass}>
      {/* Faint chalk guide box when empty or partial */}
      <rect
        x="6"
        y="6"
        width="24"
        height="24"
        rx="2"
        fill="none"
        stroke="rgba(222, 192, 138, 0.14)"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      {count >= 1 && (
        <g>
          <line x1="6" y1="6" x2="28" y2="6" stroke="#E4C68E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="29" cy="6" r="2.5" fill="#C9362B" />
        </g>
      )}
      {count >= 2 && (
        <g>
          <line x1="29" y1="8" x2="29" y2="28" stroke="#E4C68E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="29" cy="29" r="2.5" fill="#C9362B" />
        </g>
      )}
      {count >= 3 && (
        <g>
          <line x1="28" y1="29" x2="8" y2="29" stroke="#E4C68E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="7" cy="29" r="2.5" fill="#C9362B" />
        </g>
      )}
      {count >= 4 && (
        <g>
          <line x1="7" y1="28" x2="7" y2="8" stroke="#E4C68E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="7" cy="7" r="2.5" fill="#C9362B" />
        </g>
      )}
      {count >= 5 && (
        <g>
          <line x1="9" y1="27" x2="27" y2="9" stroke="#F0D49B" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="27" cy="9" r="2.4" fill="#DC4437" />
        </g>
      )}
    </svg>
  );
}

export const MatchstickTally: React.FC<{ score: number; targetScore: 15 | 30 }> = ({
  score,
  targetScore,
}) => {
  const malas = targetScore === 30 ? Math.min(15, score) : score;
  const buenas = targetScore === 30 ? Math.max(0, score - 15) : 0;

  const renderGroups = (pts: number) => {
    const groups: number[] = [];
    let rem = pts;
    while (rem > 0) {
      const take = Math.min(5, rem);
      groups.push(take);
      rem -= take;
    }
    return groups;
  };

  const malasGroups = renderGroups(malas);
  const buenasGroups = renderGroups(buenas);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5 min-h-[24px]">
        {malasGroups.length === 0 ? (
          <span className="text-[11px] text-[#9E8B76]">0</span>
        ) : (
          malasGroups.map((cnt, i) => <MatchGroup key={`m-${i}`} count={cnt} sizeClass="w-6 h-6" />)
        )}
      </div>
      {targetScore === 30 && score > 15 && (
        <>
          <span className="text-[#8C7762] text-xs">|</span>
          <div className="flex items-center gap-0.5">
            {buenasGroups.map((cnt, i) => (
              <MatchGroup key={`b-${i}`} count={cnt} sizeClass="w-6 h-6" />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

function getThreeSlotCounts(pts: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(15, pts));
  return [
    Math.min(5, clamped),
    Math.min(5, Math.max(0, clamped - 5)),
    Math.min(5, Math.max(0, clamped - 10)),
  ];
}

export const MatchstickScoreboard: React.FC<{
  myName: string;
  oppName: string;
  myScore: number;
  oppScore: number;
  targetScore: 15 | 30;
  myIsMano: boolean;
}> = ({ myName, oppName, myScore, oppScore, targetScore, myIsMano }) => {
  const myMalas = getThreeSlotCounts(targetScore === 30 ? Math.min(15, myScore) : myScore);
  const oppMalas = getThreeSlotCounts(targetScore === 30 ? Math.min(15, oppScore) : oppScore);
  const myBuenas = getThreeSlotCounts(Math.max(0, myScore - 15));
  const oppBuenas = getThreeSlotCounts(Math.max(0, oppScore - 15));

  return (
    <aside
      aria-label="Anotador de fósforos"
      className="bg-[#1E120C] border border-[#6E4D2A]/60 rounded-2xl p-3.5 shadow-xl flex flex-col justify-between gap-3 w-full md:w-[196px] lg:w-[215px] shrink-0"
    >
      <div>
        <div className="flex items-center justify-between border-b border-[#6E4D2A]/40 pb-2 mb-3">
          <span className="font-display text-base font-bold text-[#EAB64D]">Anotador</span>
          <span className="font-mono-tabular text-xs text-[#C7B39B]">A {targetScore}</span>
        </div>

        {/* Column Headers */}
        <div className="grid grid-cols-2 gap-2 text-center mb-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#F5EFE6] truncate">
              {myName}
            </div>
            <div className="text-[11px] text-[#C7B39B]">
              {myIsMano ? 'Mano' : 'Pie'}
            </div>
            <div className="font-mono-tabular text-xl font-bold text-[#EAB64D] mt-0.5">
              {myScore}
            </div>
          </div>
          <div className="min-w-0 border-l border-[#6E4D2A]/35 pl-2">
            <div className="text-xs font-semibold text-[#E2C9A6] truncate">
              {oppName}
            </div>
            <div className="text-[11px] text-[#C7B39B]">
              {!myIsMano ? 'Mano' : 'Pie'}
            </div>
            <div className="font-mono-tabular text-xl font-bold text-[#F5EFE6] mt-0.5">
              {oppScore}
            </div>
          </div>
        </div>

        {/* Vertical Malas & Buenas Matchstick Columns */}
        <div className="bg-[#150C08]/85 rounded-xl p-2.5 border border-[#6E4D2A]/30">
          {targetScore === 30 && (
            <div className="text-[11px] font-medium text-[#A9957F] text-center mb-2">
              Malas
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col items-center justify-center gap-1.5">
              {myMalas.map((cnt, i) => (
                <MatchGroup key={`mm-${i}`} count={cnt} sizeClass="w-8 h-8" />
              ))}
            </div>
            <div className="flex flex-col items-center justify-center gap-1.5 border-l border-[#6E4D2A]/35 pl-2">
              {oppMalas.map((cnt, i) => (
                <MatchGroup key={`om-${i}`} count={cnt} sizeClass="w-8 h-8" />
              ))}
            </div>
          </div>

          {/* Buenas Section (when playing to 30) */}
          {targetScore === 30 && (
            <>
              <div className="my-3 border-t border-[#D99B26]/45 relative flex justify-center">
                <span className="bg-[#150C08] px-2 -mt-2 text-[11px] font-medium text-[#EAB64D]">
                  Buenas
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col items-center justify-center gap-1.5">
                  {myBuenas.map((cnt, i) => (
                    <MatchGroup key={`mb-${i}`} count={cnt} sizeClass="w-8 h-8" />
                  ))}
                </div>
                <div className="flex flex-col items-center justify-center gap-1.5 border-l border-[#6E4D2A]/35 pl-2">
                  {oppBuenas.map((cnt, i) => (
                    <MatchGroup key={`ob-${i}`} count={cnt} sizeClass="w-8 h-8" />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="text-[11px] text-[#9E8B76] text-center">
        Fósforos por punto
      </div>
    </aside>
  );
};

export const BotAvatarSVG: React.FC<{ persona: BotPersonaId | 'online'; className?: string }> = ({
  persona,
  className = 'w-11 h-11',
}) => {
  const bgRing =
    persona === 'cheto'
      ? '#94A3B8'
      : persona === 'turro'
        ? '#22D3EE'
        : persona === 'villero'
          ? '#F59E0B'
          : persona === 'gaucho'
            ? '#8B5A2B'
            : '#C8932B';

  const shirtFill =
    persona === 'cheto'
      ? '#F1F5F9'
      : persona === 'turro'
        ? '#1E293B'
        : persona === 'villero'
          ? '#1E3A8A'
          : persona === 'gaucho'
            ? '#3B2B1E'
            : '#2A1A1A';

  return (
    <svg viewBox="0 0 64 64" className={`${className} rounded-full shrink-0`}>
      <circle cx="32" cy="32" r="31" fill="#1F140E" stroke={bgRing} strokeWidth="2.2" />
      <path d="M12,58 C12,44 20,38 32,38 C44,38 52,44 52,58 Z" fill={shirtFill} />

      {/* Character neck / collar */}
      {persona === 'cheto' && (
        // Sweater draped over polo collar
        <path d="M22,39 L32,47 L42,39" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {persona === 'turro' && (
        // Gold chain
        <path d="M24,40 Q32,48 40,40" fill="none" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
      )}
      {persona === 'villero' && (
        // Jersey stripe
        <rect x="27" y="40" width="10" height="18" fill="#FACC15" opacity="0.85" />
      )}
      {persona === 'gaucho' && (
        // Red pañuelo
        <polygon points="24,39 40,39 32,49" fill="#B92B27" stroke="#1E120C" strokeWidth="1" />
      )}
      {persona === 'mayor' && (
        // Classic shirt & bow tie
        <>
          <polygon points="27,39 37,39 32,51" fill="#F6EFE2" />
          <path d="M27,41 L37,45 L37,41 L27,45 Z" fill="#8B1E24" />
        </>
      )}

      {/* Face */}
      <circle
        cx="32"
        cy="27"
        r="11"
        fill={persona === 'villero' || persona === 'gaucho' ? '#D6A478' : '#E5BE96'}
        stroke="#1E120C"
        strokeWidth="1.4"
      />

      {/* Eyes / Sunglasses */}
      {persona === 'cheto' ? (
        // Aviator / Wayfarer shades
        <g>
          <rect x="22" y="22.5" width="8.5" height="5.5" rx="1.5" fill="#0F172A" stroke="#C8932B" strokeWidth="0.8" />
          <rect x="33.5" y="22.5" width="8.5" height="5.5" rx="1.5" fill="#0F172A" stroke="#C8932B" strokeWidth="0.8" />
          <line x1="30.5" y1="24.5" x2="33.5" y2="24.5" stroke="#C8932B" strokeWidth="1" />
        </g>
      ) : (
        <>
          <circle cx="28" cy="25.5" r="1.4" fill="#1E120C" />
          <circle cx="36" cy="25.5" r="1.4" fill="#1E120C" />
        </>
      )}

      {/* Mouth / Facial hair */}
      {persona === 'gaucho' || persona === 'mayor' ? (
        <path
          d="M25.5,31.5 Q32,27.5 38.5,31.5"
          fill="none"
          stroke={persona === 'mayor' ? '#CBD5E1' : '#24160F'}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ) : (
        <path d="M27.5,32 Q32,34.5 36.5,32" fill="none" stroke="#24160F" strokeWidth="1.6" strokeLinecap="round" />
      )}

      {/* Hair & Hats */}
      {persona === 'cheto' && (
        <path d="M21,23 C20,12 40,10 43,21 C38,16 26,17 21,23 Z" fill="#8C6239" stroke="#1E120C" strokeWidth="1" />
      )}
      {persona === 'turro' && (
        // Visera cap
        <g>
          <path d="M20,21 C20,11 44,11 44,21 Z" fill="#0E7490" stroke="#1E120C" strokeWidth="1.2" />
          <path d="M19,21 L47,22" stroke="#22D3EE" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
      {persona === 'villero' && (
        // Piluso bucket hat
        <g>
          <path d="M17,22 L47,22" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M21,21 L23,12 L41,12 L43,21 Z" fill="#1E293B" stroke="#111" strokeWidth="1.2" />
        </g>
      )}
      {persona === 'gaucho' && (
        // Chambergo gaucho hat
        <g>
          <path d="M14,20 L50,20" stroke="#26170E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M22,19 L25,9 L39,9 L42,19 Z" fill="#3B2416" stroke="#1E120C" strokeWidth="1.2" />
        </g>
      )}
      {persona === 'mayor' && (
        // Gray hair + classic café fedora + spectacles rim
        <g>
          <path d="M17,20 L47,20" stroke="#1F1714" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M22,19 L24,10 L40,10 L42,19 Z" fill="#3B312E" />
          <line x1="23" y1="17.5" x2="41" y2="17.5" stroke="#C8932B" strokeWidth="1.6" />
          <circle cx="28" cy="25.5" r="3.2" fill="none" stroke="#C8932B" strokeWidth="0.9" />
          <circle cx="36" cy="25.5" r="3.2" fill="none" stroke="#C8932B" strokeWidth="0.9" />
          <line x1="31.2" y1="25.5" x2="32.8" y2="25.5" stroke="#C8932B" strokeWidth="0.9" />
        </g>
      )}
      {persona === 'online' && (
        <path d="M20,19 C22,10 42,10 44,19 Z" fill="#3B291E" />
      )}
    </svg>
  );
};
