export function IslandEmblem({ className = 'w-full max-w-[420px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustrated floating meadow island with a small timber cottage and pine trees"
      className={className}
    >
      {/* Sky wash */}
      <rect width="420" height="300" rx="20" fill="#A9C7D8" fillOpacity="0.35" />

      {/* Sunburst Pollen Orb */}
      <circle cx="326" cy="74" r="34" fill="#E1DE33" fillOpacity="0.88" />
      <circle cx="326" cy="74" r="46" stroke="#EAAB6F" strokeWidth="1.5" strokeDasharray="4 6" />

      {/* Drifting Clouds */}
      <g className="ws-animate-drift">
        <path
          d="M70 72C70 64.268 76.268 58 84 58C88.9 58 93.2 60.5 95.7 64.3C97.8 63 100.3 62.2 103 62.2C110.2 62.2 116 68 116 75.2C116 76.1 115.9 77 115.7 77.8H71.2C70.4 76 70 74.1 70 72Z"
          fill="#F5F2E9"
        />
        <path
          d="M228 52C228 46.5 232.5 42 238 42C241.6 42 244.8 43.9 246.5 46.8C248 45.9 249.8 45.4 251.7 45.4C257 45.4 261.3 49.7 261.3 55C261.3 55.7 261.2 56.4 261 57H228.8C228.3 55.5 228 53.8 228 52Z"
          fill="#F5F2E9"
          fillOpacity="0.85"
        />
      </g>

      {/* Tidewater Horizon Ripples */}
      <ellipse cx="210" cy="222" rx="166" ry="30" fill="#A9C7D8" fillOpacity="0.65" />
      <path
        d="M68 232C118 242 302 242 352 232"
        stroke="#52796F"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M110 248C165 256 255 256 310 248"
        stroke="#52796F"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.35"
      />

      {/* Island Base & Sunlit Sand Shore */}
      <g className="ws-animate-float">
        <path
          d="M84 206C92 224 146 238 210 238C274 238 328 224 336 206C316 196 268 188 210 188C152 188 104 196 84 206Z"
          fill="#F7D9BC"
          stroke="#704214"
          strokeWidth="2"
        />

        {/* Living Canopy Hills */}
        <path
          d="M98 198C106 164 146 142 192 146C228 149 252 168 278 166C306 164 322 178 326 198C288 210 136 210 98 198Z"
          fill="#8F9779"
          stroke="#01411C"
          strokeWidth="2"
        />
        <path
          d="M118 198C136 168 176 156 214 164C250 172 280 178 308 198C268 208 154 208 118 198Z"
          fill="#2E8B57"
          stroke="#01411C"
          strokeWidth="2"
        />

        {/* Swaying Pine & Cedar Trees */}
        <g className="ws-animate-sway">
          <rect x="148" y="150" width="6" height="18" rx="2" fill="#704214" />
          <path d="M151 114L170 154H132L151 114Z" fill="#01411C" />
          <path d="M151 102L166 134H136L151 102Z" fill="#2E8B57" />
        </g>

        <g className="ws-animate-sway">
          <rect x="258" y="152" width="5" height="16" rx="2" fill="#704214" />
          <circle cx="260.5" cy="140" r="16" fill="#01411C" />
          <circle cx="256" cy="136" r="11" fill="#2E8B57" />
        </g>

        {/* Cozy Cedar Hearth Cottage */}
        <rect
          x="194"
          y="158"
          width="36"
          height="26"
          rx="3"
          fill="#F5F2E9"
          stroke="#704214"
          strokeWidth="2"
        />
        <path
          d="M188 160L212 138L236 160H188Z"
          fill="#D9795B"
          stroke="#704214"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="207" y="170" width="9" height="14" rx="1.5" fill="#7F5933" />
        <rect x="220" y="166" width="5" height="5" rx="1" fill="#EAAB6F" />

        {/* Tiny Whimsical Sprout Flag */}
        <path d="M212 138V122" stroke="#704214" strokeWidth="1.75" strokeLinecap="round" />
        <path
          d="M212 124C219 120 225 123 224 129C219 130 214 128 212 124Z"
          fill="#E1DE33"
          stroke="#01411C"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}
