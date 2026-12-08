export type BodyStyle =
  | 'vintageRoadster'
  | 'classicPreWar'
  | 'roadster507'
  | 'touring2002'
  | 'boxFlareM3'
  | 'execM5E39'
  | 'futureI8'
  | 'modernM5G90'
  | 'neueKlasse';

export type InteriorEra =
  | 'vintage'
  | 'prewar'
  | 'retro507'
  | 'classicSport'
  | 'e30M3'
  | 'execE39'
  | 'i8Future'
  | 'modernM'
  | 'neueKlasse';

export interface PaintOption {
  name: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
}

export interface UpholsteryOption {
  name: string;
  primaryHex: string;
  secondaryHex: string;
  trimHex: string;
  stitchHex: string;
}

export interface AmbientOption {
  name: string;
  leftHex: string;
  rightHex: string;
}

export interface InteriorTourStop {
  t: number; // 0..1 along interior spline
  tag: string;
  title: string;
  description: string;
  pos: [number, number, number]; // local to car center
  lookAt: [number, number, number]; // local to car center
}

export interface BmwModelSpec {
  id: string;
  year: number;
  eraLabel: string;
  name: string;
  subtitle: string;
  chassis: string;
  bodyStyle: BodyStyle;
  interiorEra: InteriorEra;
  story: string;
  specs: {
    engine: string;
    power: string;
    torque: string;
    zeroToHundred: string;
    topSpeed: string;
    drivetrain: string;
    weight: string;
    production: string;
  };
  dimensions: {
    length: number;
    width: number;
    height: number;
    wheelbase: number;
    wheelRadius: number;
    wheelWidth: number;
    groundClearance: number;
    hoodEndZ: number; // front is +Z, rear is -Z
    windshieldTopZ: number;
    roofEndZ: number;
    cabinWidth: number;
  };
  features: {
    openTop?: boolean;
    rearWing?: boolean;
    panoramicRoof?: boolean;
    illuminatedGrille?: boolean;
    chargingPort?: boolean;
    quadExhaust?: boolean;
    mStripes?: boolean;
    plateText: string;
  };
  paints: PaintOption[];
  upholsteries: UpholsteryOption[];
  ambientOptions?: AmbientOption[];
  interiorStops: InteriorTourStop[];
}

export const BMW_MODELS: BmwModelSpec[] = [
  {
    id: 'bmw-3-15',
    year: 1929,
    eraLabel: 'THE ORIGIN',
    name: 'BMW 3/15 PS',
    subtitle: 'DA 2 "Dixi" — BMW\'s Very First Automobile',
    chassis: 'DA 2 Chassis (1929–1932)',
    bodyStyle: 'vintageRoadster',
    interiorEra: 'vintage',
    story:
      'In 1928–1929, BMW entered automobile manufacturing in Eisenach with the 3/15 PS. Lightweight coachwork, wire-spoke wheels, and a 743 cc inline-four laid the mechanical foundation for nearly a century of Bavarian engineering.',
    specs: {
      engine: '743 cc Inline-4',
      power: '15 hp @ 3,000 rpm',
      torque: '38 Nm',
      zeroToHundred: 'N/A (0–60 in 18s)',
      topSpeed: '75 km/h',
      drivetrain: 'RWD • 3-Speed Manual',
      weight: '515 kg',
      production: '18,976 units',
    },
    dimensions: {
      length: 3.35,
      width: 1.42,
      height: 1.62,
      wheelbase: 2.15,
      wheelRadius: 0.34,
      wheelWidth: 0.14,
      groundClearance: 0.24,
      hoodEndZ: 0.45,
      windshieldTopZ: 0.15,
      roofEndZ: -1.15,
      cabinWidth: 1.18,
    },
    features: {
      plateText: 'IIA 1929',
    },
    paints: [
      { name: 'Eisenach Slate Blue', hex: '#2f455c', metalness: 0.25, roughness: 0.36, clearcoat: 0.65 },
      { name: 'Bavarian Cream', hex: '#dfd7c2', metalness: 0.1, roughness: 0.35, clearcoat: 0.6 },
      { name: 'Coachwork Maroon', hex: '#5c1f24', metalness: 0.2, roughness: 0.34, clearcoat: 0.7 },
    ],
    upholsteries: [
      { name: 'Saddle Hide & Walnut', primaryHex: '#7d4d2a', secondaryHex: '#4b2d18', trimHex: '#5a361d', stitchHex: '#d4b896' },
      { name: 'Aged Cognac Leather', primaryHex: '#965a30', secondaryHex: '#2f241d', trimHex: '#3f2616', stitchHex: '#e6d2b5' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'Four-Spoke Wood Wheel & Bakelite Dials',
        description: 'Upright brass-bezel speedometer, central ignition key, and long steel gear lever rising straight from the floor.',
        pos: [0.24, 1.06, -0.32],
        lookAt: [0.24, 0.96, 0.46],
      },
      {
        t: 0.35,
        tag: 'DASHBOARD',
        title: 'Painted Steel Fascia & Hand Throttle',
        description: 'Minimalist 1920s instrumentation with mechanical choke, brass switchgear, and split-pane hinged windshield.',
        pos: [0.02, 1.04, -0.25],
        lookAt: [0.0, 0.94, 0.44],
      },
      {
        t: 0.7,
        tag: 'CABIN SEATING',
        title: 'Tufted Saddle Leather Bench',
        description: 'Deep upright leather cushions framed by exposed timber coachwork and vintage crank window regulators.',
        pos: [-0.22, 1.08, 0.05],
        lookAt: [0.05, 0.82, -0.45],
      },
      {
        t: 1.0,
        tag: 'REAR LOUNGE',
        title: 'Coachbuilt Rear Bench & Cabriolet View',
        description: 'Surprisingly generous rear legroom beneath the tall fabric roof frame and split rear glass.',
        pos: [0.0, 1.08, -0.08],
        lookAt: [0.0, 0.86, -0.82],
      },
    ],
  },
  {
    id: 'bmw-328',
    year: 1936,
    eraLabel: 'PRE-WAR MOTORSPORT',
    name: 'BMW 328 Roadster',
    subtitle: 'Mille Miglia Winner & Kidney Grille Pioneer',
    chassis: '328 Tubular Frame (1936–1940)',
    bodyStyle: 'classicPreWar',
    interiorEra: 'prewar',
    story:
      'Debuted at the Nürburgring in 1936, the BMW 328 stunned Europe with its hemispherical combustion chambers, tubular spaceframe, and aerodynamic kidney grille—winning its class at Le Mans and outright at the 1940 Mille Miglia.',
    specs: {
      engine: '1,971 cc OHV Inline-6',
      power: '80 hp @ 5,000 rpm',
      torque: '126 Nm',
      zeroToHundred: '10.0 s',
      topSpeed: '155 km/h',
      drivetrain: 'RWD • 4-Speed Hurth Manual',
      weight: '830 kg',
      production: '464 units',
    },
    dimensions: {
      length: 3.9,
      width: 1.55,
      height: 1.38,
      wheelbase: 2.4,
      wheelRadius: 0.35,
      wheelWidth: 0.16,
      groundClearance: 0.2,
      hoodEndZ: 0.42,
      windshieldTopZ: 0.12,
      roofEndZ: -0.9,
      cabinWidth: 1.24,
    },
    features: {
      openTop: true,
      plateText: 'M 328 H',
    },
    paints: [
      { name: 'Silver Arrow Metallic', hex: '#c8cfd6', metalness: 0.78, roughness: 0.22, clearcoat: 0.9 },
      { name: 'Bavarian Racing White', hex: '#eceae1', metalness: 0.15, roughness: 0.25, clearcoat: 0.85 },
      { name: 'Mille Miglia Red', hex: '#8f1b22', metalness: 0.35, roughness: 0.24, clearcoat: 0.9 },
    ],
    upholsteries: [
      { name: 'Oxblood Racing Leather', primaryHex: '#6c1f23', secondaryHex: '#2c1718', trimHex: '#9aa3ad', stitchHex: '#d9c5b2' },
      { name: 'Tan Vintage Hide', primaryHex: '#945d34', secondaryHex: '#3f2818', trimHex: '#adb5bd', stitchHex: '#f1e4d3' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'Four-Spoke Banjo Wheel & Aero Screen',
        description: 'Large ivory-rimmed steering wheel with chrome spoke wires behind twin split Brooklands-style windscreens.',
        pos: [0.25, 0.98, -0.35],
        lookAt: [0.25, 0.84, 0.42],
      },
      {
        t: 0.35,
        tag: 'INSTRUMENT PANEL',
        title: 'Engine-Turned Aluminum Chronometers',
        description: 'Pure competition ergonomics: oversized tachometer, oil pressure, and water temperature gauges in spun alloy.',
        pos: [0.0, 0.98, -0.32],
        lookAt: [0.0, 0.82, 0.44],
      },
      {
        t: 0.7,
        tag: 'OPEN ROADSTER',
        title: 'Cut-Down Doors & Hand-Stitched Buckets',
        description: 'Low scalloped door sills let the driver feel the front axle while bolstered leather holds firm through fast corners.',
        pos: [-0.26, 1.02, -0.02],
        lookAt: [0.1, 0.72, -0.45],
      },
      {
        t: 1.0,
        tag: 'TONNEAU DECK',
        title: 'Rear Deck & Spare-Wheel Tail Silhouette',
        description: 'Open-sky perspective looking across the sculpted cockpit rim toward the streamlined rear deck.',
        pos: [0.0, 1.12, 0.15],
        lookAt: [0.0, 0.78, -0.75],
      },
    ],
  },
  {
    id: 'bmw-507',
    year: 1956,
    eraLabel: 'POST-WAR ICON',
    name: 'BMW 507 Roadster',
    subtitle: 'Albrecht von Goertz\'s Immortal Grand Tourer',
    chassis: '507 Series II (1956–1959)',
    bodyStyle: 'roadster507',
    interiorEra: 'retro507',
    story:
      'Penned by Count Albrecht von Goertz, the 507 introduced the horizontal twin-kidney grille and long shark-like hood that defined BMW sports cars for generations. Powered by an all-alloy V8, only 252 were ever built.',
    specs: {
      engine: '3,168 cc All-Alloy V8',
      power: '150 hp @ 5,000 rpm',
      torque: '235 Nm',
      zeroToHundred: '11.1 s',
      topSpeed: '220 km/h',
      drivetrain: 'RWD • 4-Speed ZF Manual',
      weight: '1,330 kg',
      production: '252 units',
    },
    dimensions: {
      length: 4.38,
      width: 1.65,
      height: 1.26,
      wheelbase: 2.48,
      wheelRadius: 0.34,
      wheelWidth: 0.18,
      groundClearance: 0.16,
      hoodEndZ: 0.48,
      windshieldTopZ: 0.08,
      roofEndZ: -0.95,
      cabinWidth: 1.36,
    },
    features: {
      openTop: true,
      plateText: 'M 507 H',
    },
    paints: [
      { name: 'Feather White', hex: '#ece9df', metalness: 0.22, roughness: 0.2, clearcoat: 0.95 },
      { name: 'Siam Silver', hex: '#b6bfc8', metalness: 0.75, roughness: 0.2, clearcoat: 0.95 },
      { name: 'Bavarian Blue', hex: '#234a74', metalness: 0.58, roughness: 0.22, clearcoat: 0.95 },
    ],
    upholsteries: [
      { name: 'Crimson Pleated Leather', primaryHex: '#942228', secondaryHex: '#331214', trimHex: '#dcd7cc', stitchHex: '#f5e7e7' },
      { name: 'Biscuit Cream Leather', primaryHex: '#c4a67d', secondaryHex: '#4f3e29', trimHex: '#e6e0d4', stitchHex: '#fff9ef' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'Ivory Steering Wheel & Chrome Horn Ring',
        description: 'Classic three-spoke ivory wheel framed against two crisp VDO dials and a panoramic wrap-around windshield.',
        pos: [0.3, 0.96, -0.34],
        lookAt: [0.3, 0.8, 0.42],
      },
      {
        t: 0.35,
        tag: 'CENTER FASCIA',
        title: 'Body-Colored Steel Dash & Becker Mexico',
        description: 'Sculpted painted dashboard housing chrome toggle switches, grab handle, and iconic Becker tube radio.',
        pos: [0.0, 0.96, -0.32],
        lookAt: [0.0, 0.8, 0.44],
      },
      {
        t: 0.7,
        tag: 'TOURING SEATS',
        title: 'Pleated Red Leather Grand Touring Buckets',
        description: 'Supple vertical-pleat leather seats and slender chrome-trimmed transmission tunnel.',
        pos: [-0.28, 0.98, 0.02],
        lookAt: [0.1, 0.68, -0.45],
      },
      {
        t: 1.0,
        tag: 'CABIN PANORAMA',
        title: 'Open-Air V8 Cruiser Perspective',
        description: 'From the rear bulkhead, admire the sculpted twin-cowl dash flowing seamlessly into the door panels.',
        pos: [0.0, 1.08, -0.58],
        lookAt: [0.0, 0.8, 0.4],
      },
    ],
  },
  {
    id: 'bmw-2002-turbo',
    year: 1973,
    eraLabel: 'NEUE KLASSE & TURBO',
    name: 'BMW 2002 Turbo',
    subtitle: 'Europe\'s First Turbocharged Production Car',
    chassis: 'E10 (1973–1974)',
    bodyStyle: 'touring2002',
    interiorEra: 'classicSport',
    story:
      'Featuring the signature Hofmeister kink C-pillar, riveted wide fender flares, and a KKK turbocharger, the 2002 Turbo defined the compact sports sedan template that BMW still builds upon today.',
    specs: {
      engine: '1,990 cc Turbo Inline-4',
      power: '170 hp @ 5,800 rpm',
      torque: '240 Nm',
      zeroToHundred: '7.0 s',
      topSpeed: '211 km/h',
      drivetrain: 'RWD • 4-Speed Getrag Manual',
      weight: '1,080 kg',
      production: '1,672 units',
    },
    dimensions: {
      length: 4.22,
      width: 1.68,
      height: 1.4,
      wheelbase: 2.5,
      wheelRadius: 0.32,
      wheelWidth: 0.2,
      groundClearance: 0.14,
      hoodEndZ: 0.68,
      windshieldTopZ: 0.25,
      roofEndZ: -0.95,
      cabinWidth: 1.38,
    },
    features: {
      mStripes: true,
      plateText: 'M T 2002',
    },
    paints: [
      { name: 'Chamonix White', hex: '#ecece8', metalness: 0.15, roughness: 0.22, clearcoat: 0.92 },
      { name: 'Polaris Silver', hex: '#b8c0c8', metalness: 0.78, roughness: 0.22, clearcoat: 0.92 },
      { name: 'Inka Orange', hex: '#de5b1e', metalness: 0.2, roughness: 0.2, clearcoat: 0.92 },
    ],
    upholsteries: [
      { name: 'Black Skai & Crimson Dash', primaryHex: '#202226', secondaryHex: '#131518', trimHex: '#b8252a', stitchHex: '#e21a22' },
      { name: 'Tobacco & Charcoal Cloth', primaryHex: '#6e492e', secondaryHex: '#1c1e22', trimHex: '#b8252a', stitchHex: '#d2b48c' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: '3-Spoke Sport Wheel & Red Instrument Hood',
        description: 'Signature crimson-faced instrument surround with analog tach, VDO turbo boost gauge, and skinny A-pillars.',
        pos: [0.32, 1.0, -0.25],
        lookAt: [0.32, 0.88, 0.52],
      },
      {
        t: 0.35,
        tag: 'TURBO GAUGES',
        title: 'Angled Console & Boost Pressure Dial',
        description: 'Early driver-oriented ergonomics putting the boost gauge, clock, and Getrag shifter right at hand.',
        pos: [0.02, 0.98, -0.2],
        lookAt: [0.08, 0.82, 0.48],
      },
      {
        t: 0.7,
        tag: 'CABIN ARCHIVE',
        title: 'Thin-Rim Greenhouse & Bolstered Buckets',
        description: 'Exceptional 360-degree visibility through tall glass and classic Hofmeister-kink rear quarter windows.',
        pos: [-0.28, 1.02, 0.04],
        lookAt: [0.1, 0.76, -0.45],
      },
      {
        t: 1.0,
        tag: 'REAR BENCH',
        title: 'Two-Door Touring Rear Cabin',
        description: 'Compact yet bright four-seat cabin framed by classic 1970s vinyl door cards and bright chrome trim.',
        pos: [0.0, 1.02, -0.1],
        lookAt: [0.0, 0.8, -0.82],
      },
    ],
  },
  {
    id: 'bmw-m3-e30',
    year: 1986,
    eraLabel: 'MOTORSPORT GOLDEN AGE',
    name: 'BMW M3 (E30)',
    subtitle: 'The Touring Car Legend Born for the Road',
    chassis: 'E30 M3 (1986–1991)',
    bodyStyle: 'boxFlareM3',
    interiorEra: 'e30M3',
    story:
      'Created to homologate BMW for Group A touring car racing, the E30 M3 paired box-flared steel arches and a raised rear decklid with the high-revving S14 four-cylinder—becoming the winningest touring car in history.',
    specs: {
      engine: '2,302 cc S14 Inline-4',
      power: '195 hp @ 6,750 rpm',
      torque: '230 Nm',
      zeroToHundred: '6.7 s',
      topSpeed: '235 km/h',
      drivetrain: 'RWD • 5-Speed Dog-Leg Manual',
      weight: '1,200 kg',
      production: '17,970 units',
    },
    dimensions: {
      length: 4.35,
      width: 1.68,
      height: 1.37,
      wheelbase: 2.56,
      wheelRadius: 0.32,
      wheelWidth: 0.21,
      groundClearance: 0.13,
      hoodEndZ: 0.72,
      windshieldTopZ: 0.22,
      roofEndZ: -1.0,
      cabinWidth: 1.38,
    },
    features: {
      rearWing: true,
      mStripes: true,
      plateText: 'M E30 M3',
    },
    paints: [
      { name: 'Henna Red', hex: '#b32419', metalness: 0.22, roughness: 0.2, clearcoat: 0.95 },
      { name: 'Diamond Black Metallic', hex: '#1c1f24', metalness: 0.72, roughness: 0.22, clearcoat: 0.95 },
      { name: 'Alpine White II', hex: '#f0f1ee', metalness: 0.12, roughness: 0.22, clearcoat: 0.95 },
      { name: 'Macau Blue Metallic', hex: '#1e3557', metalness: 0.72, roughness: 0.22, clearcoat: 0.95 },
    ],
    upholsteries: [
      { name: 'Black Bison Leather & M-Cloth', primaryHex: '#1f2228', secondaryHex: '#131519', trimHex: '#2c3038', stitchHex: '#e21a22' },
      { name: 'Silver-Grey Leather', primaryHex: '#8d9299', secondaryHex: '#25282e', trimHex: '#1d2026', stitchHex: '#4da3ff' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'M-Tech 3-Spoke Wheel & Amber Dials',
        description: 'Classic E30 driver-angled center stack, signature BMW orange-amber gauge illumination, and M tri-color horn badge.',
        pos: [0.32, 0.98, -0.22],
        lookAt: [0.32, 0.87, 0.56],
      },
      {
        t: 0.35,
        tag: 'DOG-LEG CONSOLE',
        title: '5-Speed Dog-Leg Shifter & Check Control',
        description: 'Driver-tilted center console featuring the iconic Motorsport shift pattern, cassettes/climate sliders, and onboard computer.',
        pos: [0.02, 0.96, -0.18],
        lookAt: [0.06, 0.78, 0.48],
      },
      {
        t: 0.7,
        tag: 'SPORT SEATS',
        title: 'Recaro-Profile Bolstered M Seats',
        description: 'Deep thigh bolsters with subtle M tri-color ribbon stitching and thin retro headrests.',
        pos: [-0.28, 0.98, 0.05],
        lookAt: [0.12, 0.72, -0.45],
      },
      {
        t: 1.0,
        tag: 'REAR CABIN',
        title: 'Sculpted Two-Plus-Two Rear Bench',
        description: 'Deeply bucketed rear seats looking forward over the iconic driver-canted E30 dashboard.',
        pos: [0.0, 1.0, -0.68],
        lookAt: [0.0, 0.82, 0.45],
      },
    ],
  },
  {
    id: 'bmw-m5-e39',
    year: 2001,
    eraLabel: 'ANALOG PERFECTION',
    name: 'BMW M5 (E39)',
    subtitle: 'The Naturally Aspirated V8 Executive Benchmark',
    chassis: 'E39 LCI (1998–2003)',
    bodyStyle: 'execM5E39',
    interiorEra: 'execE39',
    story:
      'Regarded by enthusiasts as the quintessential sports sedan, the E39 M5 introduced BMW\'s "Angel Eyes" corona-ring headlights, a hand-built 4.9L V8, and understated muscular styling with quad tailpipes.',
    specs: {
      engine: '4,941 cc S62 V8',
      power: '400 hp @ 6,600 rpm',
      torque: '500 Nm',
      zeroToHundred: '4.8 s',
      topSpeed: '250 km/h (300 delimited)',
      drivetrain: 'RWD • 6-Speed Getrag Manual',
      weight: '1,795 kg',
      production: '20,482 units',
    },
    dimensions: {
      length: 4.78,
      width: 1.8,
      height: 1.44,
      wheelbase: 2.83,
      wheelRadius: 0.33,
      wheelWidth: 0.24,
      groundClearance: 0.13,
      hoodEndZ: 0.85,
      windshieldTopZ: 0.28,
      roofEndZ: -1.15,
      cabinWidth: 1.5,
    },
    features: {
      quadExhaust: true,
      plateText: 'M E39 V8',
    },
    paints: [
      { name: 'Le Mans Blue Metallic', hex: '#1d4487', metalness: 0.82, roughness: 0.18, clearcoat: 1.0 },
      { name: 'Silverstone Metallic', hex: '#a9b5c2', metalness: 0.82, roughness: 0.2, clearcoat: 1.0 },
      { name: 'Imola Red II', hex: '#a81c22', metalness: 0.35, roughness: 0.18, clearcoat: 1.0 },
      { name: 'Carbon Black Metallic', hex: '#151b26', metalness: 0.85, roughness: 0.18, clearcoat: 1.0 },
    ],
    upholsteries: [
      { name: 'Caramel / Black Heritage Nappa', primaryHex: '#a36535', secondaryHex: '#1c1e22', trimHex: '#5b616a', stitchHex: '#d4a373' },
      { name: 'Black Nappa & Brushed Titan', primaryHex: '#1f2228', secondaryHex: '#14161a', trimHex: '#7d8590', stitchHex: '#60a5fa' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'E39 M Steering Wheel & Variable Redline Tach',
        description: 'Thick contoured M leather wheel facing grey-faced dials with warm-up LED rev limiter segments.',
        pos: [0.35, 1.04, -0.22],
        lookAt: [0.35, 0.9, 0.65],
      },
      {
        t: 0.35,
        tag: 'CENTER CONSOLE',
        title: '16:9 Widescreen Nav & Illuminated M Shifter',
        description: 'Brushed Titan Shadow trim, dual-zone climate panel, Sport throttle button, and iconic lit 6-speed knob.',
        pos: [0.0, 1.0, -0.2],
        lookAt: [0.02, 0.84, 0.62],
      },
      {
        t: 0.7,
        tag: 'NAPPA CABIN',
        title: 'Two-Tone Nappa Comfort-Sport Seats',
        description: 'Supple Caramel & Black Nappa leather embracing both front passengers with executive refinement.',
        pos: [-0.32, 1.04, 0.08],
        lookAt: [0.1, 0.78, -0.45],
      },
      {
        t: 1.0,
        tag: 'REAR EXECUTIVE BENCH',
        title: 'Rear Passenger Lounge & Alcantara Headliner',
        description: 'Full-width rear executive seating with center armrest and clear forward view of the V8 cockpit.',
        pos: [0.0, 1.06, -0.82],
        lookAt: [0.0, 0.88, 0.55],
      },
    ],
  },
  {
    id: 'bmw-i8',
    year: 2014,
    eraLabel: 'ELECTRIC VISIONARY',
    name: 'BMW i8',
    subtitle: 'Carbon-Fiber Plug-In Hybrid Supercar',
    chassis: 'I12 Coupe (2014–2020)',
    bodyStyle: 'futureI8',
    interiorEra: 'i8Future',
    story:
      'Born from the Vision EfficientDynamics concept, the BMW i8 combined a CFRP LifeDrive carbon-fiber monocoque, flying rear aero buttresses, laser headlights, and an electric-hybrid drivetrain straight out of the future.',
    specs: {
      engine: '1.5L Turbo I3 + Electric Motor',
      power: '362 hp (Combined)',
      torque: '570 Nm',
      zeroToHundred: '4.4 s',
      topSpeed: '250 km/h',
      drivetrain: 'eAWD • 6-Speed Auto + 2-Speed e-Drive',
      weight: '1,485 kg',
      production: '20,465 units',
    },
    dimensions: {
      length: 4.69,
      width: 1.94,
      height: 1.29,
      wheelbase: 2.8,
      wheelRadius: 0.34,
      wheelWidth: 0.23,
      groundClearance: 0.12,
      hoodEndZ: 0.82,
      windshieldTopZ: 0.1,
      roofEndZ: -1.12,
      cabinWidth: 1.54,
    },
    features: {
      illuminatedGrille: true,
      chargingPort: true,
      plateText: 'M i8 E',
    },
    paints: [
      { name: 'Crystal White & BMW i Blue', hex: '#eef2f6', metalness: 0.35, roughness: 0.16, clearcoat: 1.0 },
      { name: 'Sophisto Grey Brilliant', hex: '#3e434a', metalness: 0.8, roughness: 0.2, clearcoat: 1.0 },
      { name: 'Protonic Blue Metallic', hex: '#1462b8', metalness: 0.82, roughness: 0.18, clearcoat: 1.0 },
    ],
    upholsteries: [
      { name: 'Ivory White & BMW i Blue', primaryHex: '#dde3eb', secondaryHex: '#1b212c', trimHex: '#1f2937', stitchHex: '#38bdf8' },
      { name: 'Carum Spice & Carbon', primaryHex: '#8d8072', secondaryHex: '#1a1d24', trimHex: '#14171d', stitchHex: '#38bdf8' },
    ],
    ambientOptions: [
      { name: 'BMW i Electric Blue', leftHex: '#00aaff', rightHex: '#00aaff' },
      { name: 'Dynamic Amber', leftHex: '#ff7b00', rightHex: '#ff7b00' },
      { name: 'Pure White', leftHex: '#e2e8f0', rightHex: '#e2e8f0' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'Layered Aero Cockpit & Digital Cluster',
        description: 'Multi-layered sweeping cockpit wrapped around the driver with electric-blue seatbelts and digital eDrive cluster.',
        pos: [0.35, 0.94, -0.22],
        lookAt: [0.35, 0.82, 0.62],
      },
      {
        t: 0.35,
        tag: 'CENTER SPINE',
        title: 'Floating iDrive Console & Carbon Sill',
        description: 'Exposed CFRP carbon-fiber door sills and swooping center spine glowing with BMW i Electric Blue ambient contours.',
        pos: [0.0, 0.94, -0.18],
        lookAt: [0.04, 0.74, 0.56],
      },
      {
        t: 0.7,
        tag: 'LAYERED CABIN',
        title: 'Spheric Perforated Leather Sport Seats',
        description: 'Sculpted slim-shell seats accented with BMW i Blue piping and contrast stitching.',
        pos: [-0.32, 0.96, 0.06],
        lookAt: [0.1, 0.7, -0.45],
      },
      {
        t: 1.0,
        tag: 'REAR +2 LOUNGE',
        title: '2+2 Coupe Rear Perspective',
        description: 'Compact sculpted rear +2 seats beneath the swooping glass hatch looking forward across the futuristic dash.',
        pos: [0.0, 0.98, -0.78],
        lookAt: [0.0, 0.82, 0.52],
      },
    ],
  },
  {
    id: 'bmw-m5-g90',
    year: 2025,
    eraLabel: 'RECENTLY LAUNCHED • M HYBRID',
    name: 'THE M5',
    subtitle: '2025 G90 M Hybrid — 727 hp Electrified V8 Powerhouse',
    chassis: 'G90 M5 Sedan (2025)',
    bodyStyle: 'modernM5G90',
    interiorEra: 'modernM',
    story:
      'The newly launched seventh-generation BMW M5 fuses a high-revving 4.4L TwinPower Turbo V8 with an M Hybrid electric motor for 727 hp and 1,000 Nm. Finished in Frozen Deep Grey with Iconic Glow kidney grille, Kyalami Orange Merino leather, and the BMW Curved Display.',
    specs: {
      engine: '4.4L V8 TwinTurbo + e-Motor',
      power: '727 hp (535 kW)',
      torque: '1,000 Nm',
      zeroToHundred: '3.5 s',
      topSpeed: '305 km/h (M Driver\'s Pkg)',
      drivetrain: 'M xDrive AWD • 8-Speed M Steptronic',
      weight: '2,435 kg',
      production: 'Current Production',
    },
    dimensions: {
      length: 5.09,
      width: 1.97,
      height: 1.51,
      wheelbase: 3.01,
      wheelRadius: 0.36,
      wheelWidth: 0.27,
      groundClearance: 0.13,
      hoodEndZ: 0.94,
      windshieldTopZ: 0.28,
      roofEndZ: -1.28,
      cabinWidth: 1.62,
    },
    features: {
      panoramicRoof: true,
      illuminatedGrille: true,
      chargingPort: true,
      quadExhaust: true,
      plateText: 'M·CI 798E',
    },
    paints: [
      { name: 'Frozen Deep Grey', hex: '#43464b', metalness: 0.52, roughness: 0.44, clearcoat: 0.18 },
      { name: 'Isle of Man Green', hex: '#144c3b', metalness: 0.8, roughness: 0.18, clearcoat: 1.0 },
      { name: 'Marina Bay Blue', hex: '#14499e', metalness: 0.82, roughness: 0.18, clearcoat: 1.0 },
      { name: 'Black Sapphire Metallic', hex: '#14171c', metalness: 0.85, roughness: 0.18, clearcoat: 1.0 },
    ],
    upholsteries: [
      { name: 'Kyalami Orange / Black Merino', primaryHex: '#ea651e', secondaryHex: '#181a1f', trimHex: '#252830', stitchHex: '#ff7d3b' },
      { name: 'Red / Black M Merino', primaryHex: '#b81d24', secondaryHex: '#16181d', trimHex: '#252830', stitchHex: '#ef4444' },
      { name: 'Silverstone / Black Merino', primaryHex: '#cfd4dc', secondaryHex: '#17191f', trimHex: '#252830', stitchHex: '#93c5fd' },
    ],
    ambientOptions: [
      { name: 'M Cobalt & Crimson', leftHex: '#0088ff', rightHex: '#ff1e3c' },
      { name: 'Electric Cyan', leftHex: '#00d8ff', rightHex: '#0066ff' },
      { name: 'Motorsport Violet', leftHex: '#8b5cf6', rightHex: '#ef4444' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'Flat-Bottom M Wheel & Red M1/M2 Paddles',
        description: 'Sculpted M leather steering wheel with red 12 o\'clock center stripe, M1/M2 buttons, brushed aluminum pedals, and live BMW Curved Display.',
        pos: [0.38, 1.07, -0.22],
        lookAt: [0.38, 0.94, 0.72],
      },
      {
        t: 0.34,
        tag: 'INTERACTION BAR',
        title: 'BMW Curved Display & Ambient Interaction Bar',
        description: 'Panoramic dual-screen OS 8.5 M interface floating above the crystalline Interaction Bar glowing in M Blue and Crimson across carbon-fiber trim.',
        pos: [0.02, 1.05, -0.18],
        lookAt: [-0.04, 0.92, 0.72],
      },
      {
        t: 0.68,
        tag: 'FRONT BUCKET SEATS',
        title: 'Kyalami Orange M Carbon Bucket Seats',
        description: 'Two-tone Kyalami Orange and Black Merino leather with illuminated M badges and sculpted carbon-fiber seatback shells.',
        pos: [-0.36, 1.08, 0.14],
        lookAt: [0.22, 0.84, -0.45],
      },
      {
        t: 1.0,
        tag: 'REAR CABIN & SKY ROOF',
        title: 'Rear M Lounge, Carbon Backs & Panoramic Sky Roof',
        description: 'Step into the rear cabin to inspect the sculpted carbon-fiber front seatbacks, Kyalami Orange rear bench, and expansive Sky Lounge panoramic glass roof.',
        pos: [0.28, 1.12, -0.92],
        lookAt: [-0.15, 0.96, 0.35],
      },
    ],
  },
  {
    id: 'bmw-neue-klasse',
    year: 2026,
    eraLabel: 'NEWEST HORIZON',
    name: 'BMW Neue Klasse',
    subtitle: '2026 Next-Generation Electric Architecture',
    chassis: 'NA0 Vision Neue Klasse',
    bodyStyle: 'neueKlasse',
    interiorEra: 'neueKlasse',
    story:
      'Launching BMW\'s sixth-generation eDrive era, the Neue Klasse reimagines the classic shark nose and Hofmeister kink as a monolithic light sculpture—paired inside with the full-width BMW Panoramic Vision windshield display.',
    specs: {
      engine: '800V Dual-Motor eDrive Gen6',
      power: '600+ hp (Est.)',
      torque: 'Instant Dual-Axle Vectoring',
      zeroToHundred: '3.2 s',
      topSpeed: '250+ km/h',
      drivetrain: 'AWD • 800V Silicon-Carbide',
      weight: '1,980 kg (Target)',
      production: '2025/2026 Launch',
    },
    dimensions: {
      length: 4.74,
      width: 1.9,
      height: 1.44,
      wheelbase: 2.92,
      wheelRadius: 0.35,
      wheelWidth: 0.25,
      groundClearance: 0.14,
      hoodEndZ: 0.82,
      windshieldTopZ: 0.24,
      roofEndZ: -1.24,
      cabinWidth: 1.58,
    },
    features: {
      panoramicRoof: true,
      illuminatedGrille: true,
      chargingPort: true,
      plateText: 'M NK 2026',
    },
    paints: [
      { name: 'Joyous Bright Pearl', hex: '#e5e7df', metalness: 0.35, roughness: 0.18, clearcoat: 1.0 },
      { name: 'Space Silver Matte', hex: '#949ca6', metalness: 0.65, roughness: 0.38, clearcoat: 0.25 },
      { name: 'Deep Petrol Metallic', hex: '#144454', metalness: 0.82, roughness: 0.18, clearcoat: 1.0 },
    ],
    upholsteries: [
      { name: 'Sunburst Mustard Velvet', primaryHex: '#c88c24', secondaryHex: '#eae7de', trimHex: '#d4cfc4', stitchHex: '#fff5d6' },
      { name: 'Nordic Chalk & Slate', primaryHex: '#d8dde3', secondaryHex: '#252b34', trimHex: '#a3aab5', stitchHex: '#60a5fa' },
    ],
    ambientOptions: [
      { name: 'Horizon Amber', leftHex: '#f59e0b', rightHex: '#f59e0b' },
      { name: 'Glacier Cyan', leftHex: '#38bdf8', rightHex: '#38bdf8' },
      { name: 'Bavarian Aurora', leftHex: '#3b82f6', rightHex: '#22d3ee' },
    ],
    interiorStops: [
      {
        t: 0.0,
        tag: 'DRIVER COCKPIT',
        title: 'Sculpted Four-Spoke Wheel & Panoramic Vision',
        description: 'Flattened squircle steering wheel facing the pillar-to-pillar BMW Panoramic Vision projection band along the lower windshield.',
        pos: [0.36, 1.05, -0.22],
        lookAt: [0.2, 0.96, 0.72],
      },
      {
        t: 0.35,
        tag: 'CENTRAL MATRIX',
        title: 'Parallelogram Central Display & Minimalist Console',
        description: 'Chrome-free sustainable textile dashboard centered around the parallelogram touchscreen and crystal drive toggle.',
        pos: [0.0, 1.04, -0.18],
        lookAt: [0.0, 0.94, 0.68],
      },
      {
        t: 0.7,
        tag: 'LOUNGE TEXTILES',
        title: 'Corduroy & Velvet Sculpted Seats',
        description: 'Warm tactile textiles bathed in natural daylight from the seamless glass canopy.',
        pos: [-0.34, 1.06, 0.12],
        lookAt: [0.12, 0.8, -0.45],
      },
      {
        t: 1.0,
        tag: 'SKY CANOPY',
        title: 'Open Rear Lounge & Panoramic Glass Canopy',
        description: 'Expansive greenhouse proportions maximize airy rear space and uninterrupted architectural sightlines.',
        pos: [0.22, 1.1, -0.88],
        lookAt: [-0.1, 0.96, 0.4],
      },
    ],
  },
];
