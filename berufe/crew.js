import { joint, origin } from "./studio.js";

const white = 0xfffcf4, sole = 0xb9d8e6, ink = 0x221829, coral = 0xff626b;
const care = { skin:0xffb58b, hair:0x603231, top:0x20c8dc, trim:0x087a9a, pants:0x136b86 };
const crew = [
  care,
  { skin:0xbd704d, hair:0x2d1f2c, top:0xffbb27, trim:0xff7926, pants:0x37436b, vest:true },
  { skin:0xf2a36e, hair:0x532c23, top:0x2466cc, trim:0x183e8a, pants:0x193e7c, helmet:true },
  { skin:0x925135, hair:0x281e28, top:0x2c847b, trim:0x134e57, pants:0x284058, overalls:true }
];
const sides = [-1, 1];
const { sin, cos, PI } = Math;
const ease = t => (1 - cos(PI * Math.max(0, Math.min(1,t)))) / 2;

function portrait(draw, head, look, t) {
  const { skin, hair, vest, helmet, overalls } = look;
  draw(head,0,0,0, .725,.76,.675, skin);
  draw(head,0,.18,-.135, .78,.79,.69,hair,.11);
  if (helmet) {
    draw(head,0,.61,-.04,.847,.552,.79,0xffbb0c,.21);
    draw(head,0,.432,.106,.918,.083,.948,0xffcf27,.18);
    draw(head,0,.648,-.04,.122,.56,.795,0xffc634,.17);
    for (const s of sides) draw(head,s*.35,.549,-.01,.058,.562,.693,0xf6a621,.18);
  } else if (vest) {
    for (let i=0; i<10; i++) {
      const a=i*.47-.54;
      draw(head,.69*cos(a),.26+.56*sin(a),.081,.255,.253,.309,hair,.08);
    }
    for (const s of sides) draw(head,s*.273,.65,.38,.31,.272,.217,hair);
    draw(head,0,.27,-.63,.69,.74,.54,hair);
  } else {
    if (!overalls) {
      draw(head,0,.84,-.49, .32,.25,.32,coral);
      draw(head,0,1.065,-.64, .445,.41,.425,hair,.13);
    } else {
      draw(head,0,.624,-.075,.79,.41,.806,0x1d7784,.04);
      draw(head,0,.461,.446,.785,.09,.625,0x154d69);
    }
    if (!overalls) draw(joint(head,-.29,.52,.39,0,-.28,.45),0,0,0, .48,.235,.215,hair,.1);
    if (!overalls) draw(joint(head,.36,.54,.35,0,.3,-.56),0,0,0, .42,.195,.21,hair,.11);
  }
  const blink = 1 - .93 * Math.pow(Math.max(0,cos(2*PI*(t-.95)/3.2)), 180);
  for (const s of sides) {
    draw(head,s*.687,-.105,0, .138,.162,.116,skin);
    draw(head,s*.715,-.12,.075, .075,.093,.058,vest || overalls ? 0x7d3430 : 0xde765f);
    if (!helmet && !overalls) draw(head,s*.707,-.24,.05, .047,.047,.05,white,.3);
    const eye = joint(head,s*.267,.004,.611,0,s*.345);
    draw(eye,0,0,0, .128,.156*blink,.047,white);
    draw(eye,-s*.012,0,.032, .095,.136*blink,.042,0x542a22,.12);
    draw(eye,-s*.012,.014*blink,.052, .078,.109*blink,.033,ink,.12);
    if (blink > .4) draw(eye,-.037,.069*blink,.082, .029,.031*blink,.012,white);
    if (vest) {
      // Circular frames with a bridge, leaving the eyes unobstructed.
      for (let j=0; j<12; j++) {
        const a = j*PI/6;
        draw(joint(eye,.191*cos(a),.193*sin(a),.097,0,0,a),0,0,0,.024,.062,.025,ink);
      }
    }
    draw(eye,0,.24+.023*sin(3*t+s),-.045,.147,.037,.046,hair,.04,0,-1.2);
    if (!vest && !overalls) draw(joint(head,s*.399,-.176,.53,.2,s*.6),0,0,0,.113,.054,.017,0xfa907a);
  }
  if (vest) draw(head,0,.02,.716,.116,.026,.025,ink);
  draw(head,0,-.143,.661, .092,.068,.084,skin);
  draw(head,0,-.299,.621, .202,.089,.033,0x692132,.02,0,.62);
  draw(head,0,-.265,.648, .166,.033,.016,white,.02,0,1.04);
  draw(head,0,-.35,.639, .087,.027,.014,coral);
}

// Each step moves the pelvis between the two shoes. Only the free foot
// advances. Solve both leg angles from the ankle targets, also when rising.
function pose(t, travel) {
  const phase = t % 12;
  const sit = 1 - ease((phase-1.6)/1.15) + ease((phase-10.85)/1.15);
  const out = Math.max(0,Math.min(4,(phase-3.35)*2));
  const back = Math.max(0,Math.min(4,(phase-7.5)*2));

  const beat = back || out;
  const yaw = .55 + .91*ease((phase-2.7)/.65) - 1.12*ease((phase-5.35)/.8)
    - 1.8*ease((phase-6.7)/.8) + 2.01*ease((phase-9.5)/1.22);
  const feet = sides.map((s, i) => {
    const k = Math.floor(beat);
    const at = n => n === 0 || n === 4 ? n : (n%2 === i ? n-1 : n+1);
    const z = at(k) + (at(k+1)-at(k))*ease(beat-k);
    const lift = k%2 === i && k < 4 ? .17*sin(PI*beat)**2 : 0;
    return { s, z:z*travel/4, lift };
  });
  const forward = (feet[0].z + feet[1].z)/2;
  const x = back ? travel-forward : forward;
  const hip = 1.455 - .57*sit + .044*sin(PI*beat)**2;
  return { sit, yaw, feet, hip, x, forward, swing:cos(PI*beat)*Math.min(1,beat,4-beat) };
}

export function actor(draw, left, travel, t, role = 0) {
  const look = crew[role];
  const { skin, pants, top, trim } = look;
  const { sit, yaw, feet, hip, x, forward, swing } = pose(t,travel);
  const ground = joint(origin,left+x,0,0,0,yaw);
  const seat = joint(origin,left-.28,0,-.46,0,.55);
  draw(seat,0,0,0, .89,.006,.74,0x123052,-.48);
  draw(seat,0,.315,0, .58,.315,.46,trim,.08,.72);
  draw(seat,0,.535,0, .593,.097,.475,white,.08,.48);
  draw(seat,0,.64,0, .6,.072,.479,top,.09,.38);
  draw(ground,0,0,0, .88,.006,.82,0x123451,-.33);
  for (const {s,z,lift} of feet) {
    const ankleZ = z-forward+.09*sit;
    const dy = hip-.21-lift, dz = ankleZ+.56*sit;
    const half = Math.acos(Math.min(1,Math.hypot(dy,dz)/1.31));
    const axis = -Math.atan2(dz,dy);
    const thigh = joint(ground,s*.235,hip,-.56*sit,axis-half);
    const shin = joint(thigh,0,-.655,0,2*half);
    const shoe = joint(ground,s*.235,.21+lift,ankleZ, lift*.6,s*.075);
    draw(thigh,0,-.295,0,.218,.44,.227,pants,.04,.32);
    draw(shin,0,-.285,0,.19,.433,.192,pants,.05,.38);
    draw(shin,0,-.497,0,.196,.075,.194,trim,.05,.45);
    draw(ground,s*.235,.01,ankleZ+.07,.36,.008,.61,ink,-.46+lift*2);
    draw(shoe,0,-.114,.105,.224,.082,.364,sole,.07,.45);
    draw(shoe,0,-.01,.094,.22,.151,.353,white,.09,.25);
    draw(shoe,0,.075,.19,.165,.049,.09,top);
  }
  const bend = sin(PI*sit)*.34 + .07*sit;
  const body = joint(ground,0,hip,-.56*sit,bend+.038, -.085*swing,.032*swing);
  const breath = .024*sin(t*2.7);
  draw(body,0,.055,0,.472,.304,.334,pants);
  draw(body,0,.605+breath,0,.547,.642,.367,top,.06,.36);
  draw(body,0,.132,0,.547,.102,.369,trim,.06,.35);
  draw(body,0,1.244+breath,0,.218,.272,.219,skin,.05,.3);
  draw(body,0,1.13+breath,.247,.213,.157,.097,skin);
  if (look.vest) {
    draw(body,0,.41,0,.56,.083,.378,white,.1,.56);
    draw(body,0,.66,0,.559,.062,.378,white,.1,.56);
  }
  for (const s of sides) {
    if (look.helmet || look.overalls) {
      const strap = joint(body,s*.316,.91,.29,0,s*.31,-s*.162);
      draw(strap,0,0,0,.081,.345,.056,trim,.04,.62);
      draw(strap,0,-.16,.058,.049,.049,.022,0xffcf4b,.18);
    }
    const collar = joint(body,s*.135,1.065+breath,.322,0,.24*s,-.68*s);
    draw(collar,0,0,0,.047,.227,.039,look.vest ? pants : white,.05,.51);
    const arm = joint(body,s*.517,1.014+breath,0,-.14-.36*sit+s*.38*swing,0,s*.16);
    const lower = joint(arm,0,-.535,0,-.21-.28*sit+s*.105*swing,0,-s*.29);
    draw(arm,0,-.2,0,.212,.367,.229,look.vest ? 0x2c8fbf : top,.06,.31);
    draw(arm,0,-.407,0,.209,.061,.214,trim,.06,.44);
    draw(arm,0,-.497,0,.15,.187,.151,skin);
    draw(lower,0,-.206,0,.149,.335,.147,skin);
    draw(lower,0,-.53,.036,.16,.198,.162,skin);
    draw(lower,-s*.092,-.483,.153,.078,.115,.076,skin);
  }
  if (look === care) {
    const badge = joint(body,.281,.754+breath,.311,0,.29,-.075);
    draw(badge,0,0,0,.119,.13,.025,white,.07,.64);
    draw(badge,0,.115,.03,.046,.054,.019,coral);
    draw(badge,0,-.028,.03,.075,.018,.012,trim);
  }
  const head = joint(body,0,2.025+breath,.061,-bend*.8+.038*sin(3*t),
    -.29*yaw+.12*sin(2*t),.072*sin(1.7*t)-.06);
  portrait(draw,head,look,t);
}
