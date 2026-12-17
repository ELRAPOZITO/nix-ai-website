export const KAWAII_GESTURES = ["peace", "wave", "thumb", "celebrate", "shy", "surprise", "cool"]         ;
                                                           

                                    
                            
                          
                                
                              
                          
                                  
                             
                             
                         
 

export const KAWAII_PRESETS = {
  discreet: { intensity: 0.55, frequency: 0.28, speed: 0.85 },
  natural: { intensity: 0.85, frequency: 0.55, speed: 1 },
  expressive: { intensity: 1, frequency: 0.85, speed: 1.13 },
}         ;

export const DEFAULT_KAWAII                    = {
  enabled: true, hands: true, accessories: true, particles: true, mouth: true, reducedMotion: false,
  ...KAWAII_PRESETS.natural,
};

function bounded(value                    , fallback        , low        , high        ) {
  return typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback;
}

export function sanitizeKawaii(value                                    )                    {
  return {
    enabled: value?.enabled !== false,
    hands: value?.hands !== false,
    accessories: value?.accessories !== false,
    particles: value?.particles !== false,
    mouth: value?.mouth !== false,
    reducedMotion: value?.reducedMotion === true,
    intensity: bounded(value?.intensity, DEFAULT_KAWAII.intensity, 0, 1),
    frequency: bounded(value?.frequency, DEFAULT_KAWAII.frequency, 0, 1),
    speed: bounded(value?.speed, DEFAULT_KAWAII.speed, 0.55, 1.6),
  };
}

export const KAWAII_DURATION_MS = 2060;
export const KAWAII_POSE_MS = 1000;
export const KAWAII_GEOMETRY = {
  winkWidth: 0.83, winkHeight: 0.15, winkAngle: -30,
  mouthWidth: 0.58, mouthHeight: 0.26,
  handHeight: 0.93, glassesWidth: 1.67, glassesHeight: 0.37,
}         ;

export function createCoolHandMotion() {
  return { arrival: 0, placement: 0, firstFinger: 0, secondFinger: 0, exit: 0 };
}

                                                                     

                                     
                             
               
                  
                     
                    
                  
                   
                           
 

export function createKawaiiGestureFrame()                     {
  return { kind: null, lift: 0, fingers: 0, expression: 0, accessory: 0, sparkle: 0, rotation: 0, coolHand: createCoolHandMotion() };
}

const easing = (value        ) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
const phase = (time        , start        , end        ) => easing((time - start) / (end - start));

export function sampleCoolHand(target                , time        , returning         ) {
  // Fases do HTML V2 distribuídas pela duração do gesto que já existe no NIX.
  target.arrival = phase(time, 95, 335);
  target.placement = returning ? 0 : phase(time, 482, 672) * (1 - phase(time, 1423, 1534));
  const peace = returning ? 0 : phase(time, 555, 720) * (1 - phase(time, 1321, 1442));
  target.firstFinger = peace;
  target.secondFinger = peace;
  target.exit = returning ? 1 : phase(time, 1569, 1800);
}

export function sampleKawaiiGesture(target                    , kind               , ms        , intensity        , reduced         ) {
  const time = reduced ? KAWAII_POSE_MS : ms;
  target.kind = ms >= KAWAII_DURATION_MS ? null : kind;
  target.lift = phase(time, 135, 510) * (1 - phase(time, 1540, 2055));
  target.fingers = phase(time, 305, 690) * (1 - phase(time, 1420, 1760));
  target.expression = intensity * phase(time, 185, 625) * (1 - phase(time, 1440, 1890));
  target.accessory = phase(time, 95, 455) * (1 - phase(time, 1450, 2025));
  target.sparkle = phase(time, 570, 800) * (1 - phase(time, 1370, 1710));
  const wave = kind === "wave" ? 0.31 : kind === "thumb" ? 0.16 : 0.11;
  target.rotation = reduced ? 0 : Math.sin((time - 340) * 0.019) * wave * target.fingers * intensity;
  if (!target.kind) {
    target.lift = target.fingers = target.expression = target.accessory = target.sparkle = target.rotation = 0;
  }
  return target;
}
