// Original vector sculpture. All coordinates share the same local space so the
// shoulders, elbows, wrists and visor can pivot without redrawing a canvas.
(() => {
  "use strict";

  const stops = colors => colors.map(([at, color, opacity = 1]) =>
    `<stop offset="${at}%" stop-color="${color}" stop-opacity="${opacity}"/>`).join("");
  const light = "var(--beam)";
  const rim = "var(--rim-light)";
  const glass = [
    [0, "#fff"], [4, "#b8dfff"], [10, "#fdfaff"], [19, "#6e83aa"],
    [29, "#18254a"], [43, "#e4ebff"], [48, rim], [56, "#0d1534"],
    [70, "#58608a"], [81, "#ff5672"], [86, "#240e2a"], [94, "#fefaff"], [100, light]
  ];

  function arm(side) {
    return `<g transform="${side === "left" ? "translate(300 0) scale(-1 1)" : ""}">
      <g class="t-arm t-${side}">
        <use href="#t-lens" transform="translate(201 202) rotate(38) scale(.85 1)"/>
        <g class="t-elbow">
          <use href="#t-lens" transform="translate(224 211) rotate(-16) scale(1.48 1.19)"/>
          <path d="M210 199q-9 11 2 25" stroke="url(#t-edge)" stroke-width="3" fill="none"/>
          <g class="t-hand">
            <use href="#t-lens" transform="translate(246 196) rotate(-54) scale(.99 .54)"/>
            <use href="#t-lens" transform="translate(258 206) rotate(-6) scale(1.49 .86)"/>
            <use href="#t-lens" transform="translate(244 208) rotate(13) scale(.94 .89)"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  window.createToniRobot = () => `
    <svg class="tarif-toni__svg" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="t-edge" x2="1" y2=".45">${stops(glass)}</linearGradient>
        <linearGradient id="t-band" x1=".32" x2=".6" y2="1">${stops([
          [0,"#fff"],[6,rim],[13,"#151f42"],[20,"#779ddd",.55],[27,"#fff"],
          [33,"#728cbd"],[39,"#171832"],[73,"#10142e",.6],[84,"#425683"],[92,rim],[98,"#fff"],[100,light]
        ])}</linearGradient>
        <radialGradient id="t-glass" cx=".48" cy=".4" r=".61">${stops([
          [0,"#182554",.24],[49,"#4e8aca",.24],[67,"#13223c",.63],[79,"#899ccd",.76],
          [87,"#ebf7ff",.97],[91,"#a8b1e8",.69],[96,"#16223b",.9],[100,rim]
        ])}</radialGradient>
        <radialGradient id="t-black" cx=".53" cy=".45" r=".61">${stops([
          [0,"#010209"],[49,"#020714"],[64,"#06122a"],[74,"#02030a"],
          [82,"#1a1c30"],[89,"#676882"],[94,"#100f20"],[99,"#fbe8ff"]
        ])}</radialGradient>
        <radialGradient id="t-halo">${stops([[0,"white"],[13,light,.93],[45,light,.28],[100,light,0]])}</radialGradient>
        <linearGradient id="t-reflect" x2=".35" y2="1">${stops([[0,"#fff"],[27,"#daeaff",.86],[55,"#789ce8",.22],[100,rim,0]])}</linearGradient>
        <linearGradient id="t-flare">${stops([[0,light,0],[30,light],[61,"#fff"],[80,light],[100,light,0]])}</linearGradient>
        <filter id="t-bloom" x="-55%" width="210%" y="-65%" height="230%" color-interpolation-filters="sRGB">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <g id="t-lens">
          <ellipse rx="17" ry="16" fill="url(#t-glass)" stroke="url(#t-edge)" stroke-width="1.8"/>
          <path d="M-16 0C-12 -19 6 -18 12 -9Q-2 -14 -16 0" fill="white"/>
          <path d="M-13 4Q-4 20 12 6Q0 25 -13 4" fill="var(--beam)"/>
          <ellipse cx="-6" cy="-9" rx="4" ry="2.5" fill="white"/>
        </g>
        <g id="t-ear">
          <ellipse rx="16" ry="31" fill="url(#t-band)" stroke="url(#t-edge)" stroke-width="2"/>
          <ellipse cx="7" rx="11" ry="28" fill="#0c1430" stroke="url(#t-edge)" stroke-width="3"/>
          <ellipse cx="10" rx="9" ry="26" fill="none" stroke="var(--beam)" stroke-width="3" filter="url(#t-bloom)"/>
          <ellipse cx="13" rx="9" ry="25" fill="url(#t-glass)" stroke="url(#t-band)" stroke-width="2"/>
          <path d="M7 -24Q19 -29 21 -6Q16 -23 7 -16Z" fill="white"/>
        </g>
      </defs>
      <g class="t-base">
        <ellipse cx="150" cy="276" rx="125" ry="24" fill="url(#t-halo)"/>
        <ellipse cx="150" cy="268" rx="91" ry="13" stroke="var(--beam)" stroke-width="1.7" fill="none" filter="url(#t-bloom)"/>
        <ellipse cx="150" cy="285" rx="42" ry="5" stroke="var(--beam)" stroke-width="1.7" fill="none" filter="url(#t-bloom)"/>
      </g>
      <g class="t-float">
        ${arm("left")}${arm("right")}
        <g transform="rotate(4 150 205)">
          <use href="#t-lens" transform="translate(150 236) scale(2.02 1.58)"/>
          <rect x="96" y="164" width="108" height="84" rx="40" fill="url(#t-glass)" stroke="url(#t-edge)" stroke-width="3"/>
          <rect x="106" y="169" width="88" height="72" rx="33" fill="url(#t-black)" opacity=".85" stroke="url(#t-band)" stroke-width="2"/>
          <path d="M97 204Q100 159 148 165Q107 169 97 204M177 236Q201 219 192 185Q212 218 177 236" fill="white"/>
          <ellipse cx="150" cy="239" rx="44" ry="9" fill="url(#t-halo)" opacity=".6"/>
          <g class="t-core" stroke="var(--rim-light)" fill="none" stroke-linejoin="round" stroke-width="2.4" filter="url(#t-bloom)">
            <path stroke="#f3fcff" d="M150 197V204M133 212V204H167V212"/>
            <rect x="141" y="184" width="18" height="13" rx="1"/>
            <rect x="124" y="212" width="18" height="13" rx="1"/>
            <rect x="158" y="212" width="18" height="13" rx="1"/>
          </g>
          <path fill="url(#t-reflect)" d="M111 193Q126 157 171 179Q135 170 111 193"/>
          <path d="M102 216Q108 233 129 237Q108 237 102 216" fill="#ff7a93"/>
          <ellipse cx="150" cy="166" rx="27" ry="7" fill="url(#t-edge)" stroke="white"/>
        </g>
        <g class="t-head">
          <use href="#t-ear" transform="translate(63 110) scale(-1 1) rotate(-8)"/>
          <path d="M60 105C60 -17 223 -14 241 91C255 164 196 164 150 164C93 164 57 154 60 105Z"
            stroke="url(#t-edge)" stroke-width="4" fill="url(#t-band)"/>
          <path d="M61 107C62 21 162 -18 232 63Q209 34 176 35Q79 30 61 107" fill="url(#t-glass)" stroke="url(#t-edge)" stroke-width="1.6"/>
          <path d="M114 20C163 -2 237 15 242 52C244 66 225 40 202 42Q169 9 114 20Z"
            fill="url(#t-glass)" stroke="url(#t-band)" stroke-width="1.7"/>
          <path d="M149 11Q214 10 231 45Q213 20 149 11" fill="var(--beam)"/>
          <path d="M202 28Q233 39 237 49L219 41Z" fill="#ff546b"/>
          <ellipse cx="128" cy="27" rx="19" ry="5" transform="rotate(-8 128 27)" fill="url(#t-reflect)"/>
          <path fill="url(#t-reflect)" d="M67 83C90 17 181 15 219 63Q170 27 111 40Q80 53 67 83"/>
          <path d="M73 72Q87 16 154 14Q99 18 73 72" fill="white"/>
          <use href="#t-ear" transform="translate(235 108) rotate(11)"/>
          <path d="M69 106C68 60 99 45 147 45C206 45 232 66 230 105C228 140 209 147 150 147C87 147 70 138 69 106Z"
            fill="url(#t-black)" stroke="url(#t-edge)" stroke-width="3.2"/>
          <path d="M72 99Q73 47 146 47Q97 50 87 91Z" fill="url(#t-reflect)"/>
          <path d="M93 66C114 39 189 44 213 72Q162 51 93 66" fill="url(#t-reflect)" opacity=".56"/>
          <path d="M218 74Q245 137 187 144Q235 136 218 74" fill="#ff445f" opacity=".8" filter="url(#t-bloom)"/>
          <path d="M64 123Q85 156 184 148Q142 156 100 146Q122 162 181 161Q81 172 64 123" fill="url(#t-reflect)"/>
          <path d="M99 151Q157 169 211 145Q197 163 140 163Z" fill="url(#t-flare)"/>
          <path d="M70 79C89 33 152 37 197 49Q96 32 70 79" fill="white"/>
          <path fill="url(#t-reflect)" d="M76 97Q81 62 108 58Q83 71 76 115Z"/>
          <path fill="url(#t-flare)" d="M98 138Q134 147 190 141Q137 152 98 138"/>
          <g class="t-gaze" stroke="var(--beam)" stroke-linecap="round" fill="none" filter="url(#t-bloom)">
            <g class="t-eyes">
              <path class="t-open" d="M114 89V108M186 89V108" stroke-width="16"/>
              <path class="t-smile" d="M94 105Q112 73 132 105M167 105Q186 73 206 105" stroke-width="10"/>
              <path class="t-rest" d="M99 101Q114 114 129 101M171 101Q186 114 201 101" stroke-width="6"/>
            </g>
          </g>
        </g>
      </g>
      <g class="t-holo" stroke="var(--beam)" stroke-width="2" fill="none" filter="url(#t-bloom)">
        <path d="M254 147L268 133L282 147L268 161ZM268 161V175M257 170L268 176L279 170"/>
      </g>
      <g class="t-sparks" stroke-width="5" stroke-linecap="round">
        <path stroke="#ff647b" d="M43 69l-4 -8M249 25l-8 5"/>
        <path stroke="#73ffd2" d="M64 39l-6 -6M265 69l6 -7"/>
        <path stroke="#ffd46c" d="M31 105l-7 3M273 103l8 3"/>
      </g>
    </svg>`;
})();
