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

// Six alternating steps each way. Ease only the last part of the stride
// into a turn. The feet keep marking time while the body changes direction.
export function march(t, travel) {
  const beat = t * 1.85;
  const phase = beat % 12;
  const distance = Math.min(phase, 12-phase);
  const edge = Math.min(distance, 6-distance);
  const turn = Math.min(1, edge/.8);
  const speed = sin(turn*PI/2);
  const yaw = (phase < 6 ? 1 : -1) * speed * 1.24;
  const ramp = .8 * (1-2/PI);
  const stride = travel / (6-2*ramp);
  const offset = stride * (edge < .8 ? .8*2/PI*(1-cos(turn*PI/2)) : edge-ramp);
  const x = distance < 3 ? offset : travel-offset;
  const step = Math.floor(beat), u = beat-step;
  const lift = sin(PI*u)**2;
  const feet = sides.map((s,i) => {
    const free = step%2 === i;
    // The planted shoe travels backwards relative to the hip. The free
    // shoe catches up and matches the planted velocity at touchdown.
    const z = (free ? u-.5-sin(2*PI*u)/PI : .5-u) * stride * speed;
    return { s, z, lift:free ? .195*lift : 0 };
  });
  return { x, yaw, feet, hip:1.445+.051*lift, swing:cos(PI*beat) };
}

export function actor(draw, left, travel, t, role = 0) {
  const look = crew[role];
  const { skin, pants, top, trim } = look;
  const { yaw, feet, hip, x, swing } = march(t,travel);
  const ground = joint(origin,left+x,0,0,0,yaw);
  draw(ground,0,0,0, .88,.006,.82,0x123451,-.33);
  for (const {s,z,lift} of feet) {
    const dy = hip-.21-lift;
    const half = Math.acos(Math.min(1,Math.hypot(dy,z)/1.31));
    const axis = -Math.atan2(z,dy);
    const thigh = joint(ground,s*.235,hip,0,axis-half);
    const shin = joint(thigh,0,-.655,0,2*half);
    const shoe = joint(ground,s*.235,.21+lift,z, lift*.6,s*.075);
    draw(thigh,0,-.295,0,.218,.44,.227,pants,.04,.32);
    draw(shin,0,-.285,0,.19,.433,.192,pants,.05,.38);
    draw(shin,0,-.497,0,.196,.075,.194,trim,.05,.45);
    draw(ground,s*.235,.01,z+.07,.36,.008,.61,ink,-.46+lift*2);
    draw(shoe,0,-.114,.105,.224,.082,.364,sole,.07,.45);
    draw(shoe,0,-.01,.094,.22,.151,.353,white,.09,.25);
    draw(shoe,0,.075,.19,.165,.049,.09,top);
  }
  const body = joint(ground,0,hip,0,.038,-.43*yaw-.075*swing,.032*swing);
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
    // Brace one arm out to the side in world space, so the sign stays
    // readable through both turns and never sweeps across the face.
    const shoulder = joint(body,s*.517,1.014+breath,0);
    const raised = s === 1;
    const arm = raised
      ? joint(origin,shoulder[9],shoulder[10],shoulder[11],-.42,0,.71)
      : joint(shoulder,0,0,0,-.14-.44*swing,0,-.16);
    const elbow = joint(arm,0,-.535,0);
    const lower = raised
      ? joint(origin,elbow[9],elbow[10],elbow[11],0,0,1.94+.065*swing)
      : joint(elbow,0,0,0,-.21-.105*swing,0,.29);
    draw(arm,0,-.2,0,.212,.367,.229,look.vest ? 0x2c8fbf : top,.06,.31);
    draw(arm,0,-.407,0,.209,.061,.214,trim,.06,.44);
    draw(arm,0,-.497,0,.15,.187,.151,skin);
    draw(lower,0,-.206,0,.149,.335,.147,skin);
    draw(lower,0,-.53,.036,.16,.198,.162,skin);
    draw(lower,-s*.092,-.483,.153,.078,.115,.076,skin);
    if (raised) {
      const hand = joint(lower,0,-.53,.036);
      const grip = joint(origin,hand[9],hand[10],hand[11],0,0,.036*sin(5*t));
      const pole = joint(grip,0,0,0,0,0,-.58);
      draw(pole,0,.72,0,.069,1.16,.069,0xaf6435,.08,.94);
      const board = joint(grip,1.82,1.51,.32,0,.08*sin(3*t),role%2 ? -.055 : .052);
      draw(board,0,0,0,1.82,role%2 ? 1.025 : .85,.06,white,0,-1,role%2);
    }
  }
  if (look === care) {
    const badge = joint(body,.281,.754+breath,.311,0,.29,-.075);
    draw(badge,0,0,0,.119,.13,.025,white,.07,.64);
    draw(badge,0,.115,.03,.046,.054,.019,coral);
    draw(badge,0,-.028,.03,.075,.018,.012,trim);
  }
  const head = joint(body,0,2.025+breath,.061,.038*sin(3*t),
    .105*yaw+.12*sin(2*t),.072*sin(1.7*t)-.06);
  portrait(draw,head,look,t);
}
