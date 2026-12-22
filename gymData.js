export const GYM_LAYOUT = {
  sceneName: "Outdoor_Calisthenics_and_Concrete_Gym_Accurate",
  units: "meters",
  groundZones: [
    {
      id: "main_concrete_pad",
      type: "concrete_slab",
      position: [0, 0, 0],
      size: [7.2, 0.12, 6.4],
      notes: "Primary machine pad; bordered on the south (+Z) by the park walkway, west (-X) by graffiti wall, north (-Z) by court fence, east (+X) by tire dirt zone."
    },
    {
      id: "park_walkway",
      type: "walkway_slab",
      position: [3.5, 0, 4.4],
      size: [24.0, 0.04, 2.4],
      notes: "Tiled-border concrete park walkway separating the main pad & tire pit (north) from the combat pad (south)."
    },
    {
      id: "monkey_bar_strip",
      type: "concrete_slab",
      position: [4.6, 0, -5.8],
      size: [3.6, 0.12, 1.2],
      notes: "North-east concrete strip directly adjacent to the green-walled chain-link basketball/microfutbol court."
    },
    {
      id: "tire_and_dirt_zone",
      type: "dirt_grass",
      position: [6.4, 0, -0.4],
      size: [5.4, 0.03, 7.0],
      notes: "Open tree-shaded dirt area directly east of the main pad and north of the walkway, containing truck tires and the giant tractor tire."
    },
    {
      id: "combat_pad",
      type: "concrete_slab",
      position: [6.5, 0, 8.8],
      size: [4.6, 0.12, 4.4],
      notes: "Separate concrete slab on the south side of the walkway housing the 4-way cross-arm heavy bag post and coiled battle rope."
    }
  ],
  equipment: [
    {
      id: "multi_station_rig",
      name: "Blue/Yellow 4-Way Multi-Station Tower (Pull-Up / Dip / Leg Press / Bench)",
      zone: "main_concrete_pad",
      position: [-0.3, 0.12, -1.35],
      size: [2.3, 2.38, 1.5],
      color: ["blue", "yellow"],
      features: ["overhead_pullup_bar", "north_dip_handles", "west_leg_press_lever", "east_attached_bench"]
    },
    {
      id: "seated_rower",
      name: "Blue/Yellow Seated Rowing Machine",
      zone: "main_concrete_pad",
      position: [1.55, 0.12, 0.45],
      size: [1.2, 1.15, 0.7],
      color: ["blue", "yellow"]
    },
    {
      id: "elliptical_air_walker",
      name: "Blue/Yellow Standing Cross-Trainer / Air Walker",
      zone: "main_concrete_pad",
      position: [-2.2, 0.12, 2.1],
      size: [1.1, 1.5, 0.9],
      color: ["blue", "yellow"]
    },
    {
      id: "decline_situp_bench",
      name: "Blue Decline Sit-Up Bench with 4 Foam Rollers",
      zone: "main_concrete_pad",
      position: [-2.2, 0.12, -0.15],
      size: [1.5, 0.95, 0.55],
      color: ["blue"]
    },
    {
      id: "upright_leg_post",
      name: "Blue Upright Dual-Pad Core / Leg Anchor Post",
      zone: "main_concrete_pad",
      position: [-2.55, 0.12, -2.05],
      size: [0.65, 1.25, 0.65],
      color: ["blue"]
    },
    {
      id: "low_anchor_bar",
      name: "Low Blue Floor Push-Up / Core Anchor Bars",
      zone: "main_concrete_pad",
      positions: [
        [2.45, 0.12, 2.05],
        [2.95, 0.12, 1.05]
      ],
      size: [0.9, 0.45, 0.42],
      color: ["blue"]
    },
    {
      id: "diy_bucket_kettlebell",
      name: "Concrete Bucket T-Handle Weight on Cinder Blocks",
      zone: "main_concrete_pad",
      position: [3.75, 0.12, 0.25],
      size: [0.55, 0.55, 0.4],
      color: ["grey", "white"]
    },
    {
      id: "monkey_bars",
      name: "Blue Overhead Monkey Bars & End Ladders",
      zone: "monkey_bar_strip",
      position: [4.6, 0.12, -5.8],
      size: [3.2, 2.3, 1.0],
      color: ["blue"]
    },
    {
      id: "concrete_barbells",
      name: "DIY Concrete & Jug Barbells (6 units)",
      zone: "main_concrete_pad_and_dirt",
      positions: [
        [-3.9, 0.0, 3.3],
        [-2.3, 0.0, 2.95],
        [-1.0, 0.12, 1.35],
        [1.1, 0.12, 2.35],
        [0.55, 0.12, -1.35],
        [2.5, 0.0, -3.5]
      ],
      size: [1.5, 0.28, 0.28],
      notes: "Red-shaft yellow barbell, blue-ring white jug barbell, yellow barbell with chain, blue-shaft barbell, and grey concrete barbells."
    },
    {
      id: "concrete_dumbbells",
      name: "DIY Concrete Dumbbells (4 pairs)",
      zone: "main_concrete_pad_and_dirt",
      positions: [
        [-0.8, 0.12, 2.2],
        [0.2, 0.12, 0.35],
        [2.8, 0.12, 2.55],
        [-3.9, 0.0, -0.5]
      ],
      size: [0.45, 0.18, 0.18]
    },
    {
      id: "giant_tractor_tire",
      name: "Giant Tractor Tire (Heavy Flips)",
      zone: "tire_and_dirt_zone",
      position: [6.8, 0.0, -2.1],
      size: [1.7, 0.65, 1.7],
      color: ["black"]
    },
    {
      id: "medium_truck_tires",
      name: "Medium/Large Truck Tires",
      zone: "tire_and_dirt_zone",
      positions: [
        [4.5, 0.0, 1.55],
        [5.75, 0.0, 2.05],
        [5.15, 0.0, 2.22]
      ],
      size: [1.1, 0.35, 1.1],
      color: ["black"]
    },
    {
      id: "small_tires",
      name: "Small Car/Utility Tires (near court fence)",
      zone: "tire_and_dirt_zone",
      position: [-5.4, 0.0, -5.1],
      size: [0.75, 0.25, 0.75],
      color: ["black"]
    },
    {
      id: "tire_heavy_bag_rig",
      name: "4-Way Cross-Arm Heavy Bag Post (2 Tire Bags + Teardrop Bag + Speed Disc)",
      zone: "combat_pad",
      position: [6.5, 0.12, 8.8],
      size: [2.2, 2.75, 2.2],
      color: ["dark_brown", "black"],
      features: ["two_hanging_stacked_tire_bags", "teardrop_heavy_bag", "speed_bag_disc", "steel_chains"]
    },
    {
      id: "battle_rope",
      name: "Black Battle Rope (coiled around combat post base)",
      zone: "combat_pad",
      position: [6.5, 0.12, 9.35],
      size: [1.4, 0.15, 1.2],
      color: ["black"]
    }
  ]
};

export const WORKOUT_DAYS = [
  {
    id: "push",
    label: "Day 1: Push",
    subtitle: "Chest, Shoulders, Triceps & Core",
    accent: "#38bdf8",
    exercises: [
      {
        id: "bench_press",
        name: "Tower Barbell Bench Press",
        setsReps: "4 x 6–8",
        equipmentId: "concrete_barbells",
        unitIndex: 4,
        animType: "bench_press",
        mannequinPose: { position: [0.35, 0.12, -1.35], rotationY: Math.PI / 2 },
        cameraOffset: [2.2, 1.6, 2.5],
        targetOffset: [0.2, 0.65, 0],
        cue: "Retract shoulder blades on the bench; lower bar to mid-chest, press vertically."
      },
      {
        id: "dips",
        name: "Parallel Bar Dips",
        setsReps: "4 x 8–12",
        equipmentId: "multi_station_rig",
        animType: "dips",
        mannequinPose: { position: [-0.3, 0.12, -1.92], rotationY: 0 },
        cameraOffset: [2.4, 1.9, -2.5],
        targetOffset: [0, 1.25, 0.25],
        cue: "Control descent to 90° elbow bend, press smoothly to lockout."
      },
      {
        id: "overhead_press",
        name: "Red-Shaft Barbell Overhead Press",
        setsReps: "4 x 6–8",
        equipmentId: "concrete_barbells",
        unitIndex: 0,
        animType: "overhead_press",
        mannequinPose: { position: [-3.9, 0.0, 3.3], rotationY: 0.4 },
        cameraOffset: [2.2, 1.7, 2.4],
        targetOffset: [0, 1.25, 0],
        cue: "Brace core and glutes; press the red-shaft yellow barbell overhead."
      },
      {
        id: "low_bar_pushups",
        name: "Low-Bar Incline Push-Ups",
        setsReps: "3 x 12–15",
        equipmentId: "low_anchor_bar",
        unitIndex: 0,
        animType: "low_bar_pushups",
        mannequinPose: { position: [2.45, 0.12, 3.31], rotationY: Math.PI },
        cameraOffset: [2.3, 1.4, 2.2],
        targetOffset: [0, 0.45, -0.6],
        cue: "Keep torso rigid from heels to head; lower chest cleanly to the blue bar."
      },
      {
        id: "decline_pushups",
        name: "Feet-Elevated Upper-Chest Push-Ups",
        setsReps: "3 x 10–15",
        equipmentId: "low_anchor_bar",
        unitIndex: 1,
        animType: "decline_pushups",
        mannequinPose: { position: [2.95, 0.12, 1.05], rotationY: 0 },
        cameraOffset: [2.4, 1.4, 2.4],
        targetOffset: [0, 0.35, 0.65],
        cue: "Feet hooked atop the high floor bar; target upper chest with tight core."
      },
      {
        id: "lateral_raises",
        name: "Concrete Dumbbell Lateral Raises",
        setsReps: "3 x 12–15",
        equipmentId: "concrete_dumbbells",
        unitIndex: 0,
        animType: "lateral_raises",
        mannequinPose: { position: [-0.8, 0.12, 2.2], rotationY: 0 },
        cameraOffset: [2.1, 1.6, 2.3],
        targetOffset: [0, 1.15, 0],
        cue: "Lead with elbows up to shoulder height without shrugging traps."
      },
      {
        id: "skullcrushers",
        name: "Bench Barbell Skullcrushers",
        setsReps: "3 x 10–12",
        equipmentId: "concrete_barbells",
        unitIndex: 4,
        animType: "skullcrushers",
        mannequinPose: { position: [0.35, 0.12, -1.35], rotationY: Math.PI / 2 },
        cameraOffset: [2.2, 1.6, 2.5],
        targetOffset: [0.1, 0.75, 0],
        cue: "Keep upper arms angled slightly back to stretch the triceps long head."
      },
      {
        id: "decline_situps",
        name: "Decline Bench Sit-Ups",
        setsReps: "3 x 15–20",
        equipmentId: "decline_situp_bench",
        animType: "decline_situps",
        mannequinPose: { position: [-2.2, 0.12, -0.15], rotationY: Math.PI / 2 },
        cameraOffset: [1.8, 1.5, 2.6],
        targetOffset: [0, 0.55, 0],
        cue: "Hook feet under the blue rollers, lower with control, curl ribs to hips."
      }
    ]
  },
  {
    id: "pull",
    label: "Day 2: Pull",
    subtitle: "Back, Biceps, Rear Delts & Conditioning",
    accent: "#fbbf24",
    exercises: [
      {
        id: "pullups",
        name: "Overhead Pull-Ups",
        setsReps: "4 x 6–10",
        equipmentId: "multi_station_rig",
        animType: "pullups",
        mannequinPose: { position: [-0.3, 0.12, -1.90], rotationY: 0 },
        cameraOffset: [2.5, 2.1, -2.7],
        targetOffset: [0, 1.65, 0.2],
        cue: "Pull chest toward the overhead bar; pause briefly at the top."
      },
      {
        id: "monkey_bar_pulls",
        name: "Monkey Bar Hanging Pulls",
        setsReps: "3 x 8–10",
        equipmentId: "monkey_bars",
        animType: "monkey_bar_pulls",
        mannequinPose: { position: [4.6, 0.12, -5.8], rotationY: 0 },
        cameraOffset: [2.8, 2.0, 3.0],
        targetOffset: [0, 1.55, 0],
        cue: "Neutral grip across the overhead rungs; drive elbows down into lats."
      },
      {
        id: "seated_machine_rows",
        name: "Seated Rower Pulls",
        setsReps: "4 x 10–12",
        equipmentId: "seated_rower",
        animType: "seated_machine_rows",
        mannequinPose: { position: [1.80, 0.12, 0.39], rotationY: -Math.PI / 2 + 0.25 },
        cameraOffset: [2.2, 1.5, 2.4],
        targetOffset: [-0.25, 0.75, 0],
        cue: "Sit tall on the saddle, feet planted on the pedals, pull the curved yellow bar."
      },
      {
        id: "bent_over_rows",
        name: "Bent-Over Barbell Rows (Chain Bar)",
        setsReps: "4 x 8–10",
        equipmentId: "concrete_barbells",
        unitIndex: 2,
        animType: "bent_over_rows",
        mannequinPose: { position: [-1.0, 0.12, 1.35], rotationY: 0.25 },
        cameraOffset: [2.4, 1.5, 2.4],
        targetOffset: [0, 0.85, 0],
        cue: "Hinge 45° at hips with flat back; row the yellow-chain barbell to ribs."
      },
      {
        id: "rear_delt_flyes",
        name: "Bent-Over Dumbbell Rear Delt Flyes",
        setsReps: "3 x 12–15",
        equipmentId: "concrete_dumbbells",
        unitIndex: 1,
        animType: "rear_delt_flyes",
        mannequinPose: { position: [0.2, 0.12, 0.35], rotationY: 0 },
        cameraOffset: [2.2, 1.5, 2.3],
        targetOffset: [0, 0.9, 0],
        cue: "Hinge at hips; sweep concrete dumbbells wide to target posterior delts."
      },
      {
        id: "hammer_curls",
        name: "Dumbbell Hammer Curls",
        setsReps: "3 x 10–12",
        equipmentId: "concrete_dumbbells",
        unitIndex: 2,
        animType: "hammer_curls",
        mannequinPose: { position: [2.8, 0.12, 2.55], rotationY: 0 },
        cameraOffset: [2.1, 1.5, 2.2],
        targetOffset: [0, 1.05, 0],
        cue: "Neutral palms-in grip; keep elbows pinned at sides to hit biceps & forearms."
      },
      {
        id: "barbell_shrugs",
        name: "Concrete Barbell Trap Shrugs",
        setsReps: "3 x 12–15",
        equipmentId: "concrete_barbells",
        unitIndex: 5,
        animType: "barbell_shrugs",
        mannequinPose: { position: [2.5, 0.0, -3.5], rotationY: 0 },
        cameraOffset: [2.2, 1.6, 2.3],
        targetOffset: [0, 1.05, 0],
        cue: "Pull shoulders straight up toward ears; pause 1 second at the top."
      },
      {
        id: "battle_rope_waves",
        name: "Battle Rope Alternating Waves",
        setsReps: "4 x 30s",
        equipmentId: "battle_rope",
        animType: "battle_rope_waves",
        mannequinPose: { position: [6.5, 0.12, 10.50], rotationY: Math.PI },
        cameraOffset: [2.8, 1.8, 2.8],
        targetOffset: [0, 0.75, -0.6],
        cue: "Drop into a half-squat stance and whip alternating waves to the post."
      },
      {
        id: "heavy_bag_combos",
        name: "Stacked-Tire Heavy Bag Combos",
        setsReps: "4 x 45s",
        equipmentId: "tire_heavy_bag_rig",
        animType: "heavy_bag_combos",
        mannequinPose: { position: [8.25, 0.12, 8.8], rotationY: -Math.PI / 2 },
        cameraOffset: [2.3, 1.9, 3.0],
        targetOffset: [-0.45, 1.35, 0],
        cue: "Stay light on the balls of your feet; rotate hips into jab-cross-hook."
      }
    ]
  },
  {
    id: "legs",
    label: "Day 3: Legs",
    subtitle: "Quads, Hamstrings, Calves & Core",
    accent: "#34d399",
    exercises: [
      {
        id: "squats",
        name: "Concrete Barbell Squats",
        setsReps: "4 x 6–8",
        equipmentId: "concrete_barbells",
        unitIndex: 3,
        animType: "squats",
        mannequinPose: { position: [1.1, 0.12, 2.35], rotationY: -0.35 },
        cameraOffset: [2.3, 1.7, 2.3],
        targetOffset: [0, 0.95, 0],
        cue: "Sit hips back and down below parallel, driving knees out over toes."
      },
      {
        id: "rdls",
        name: "Jug Barbell RDLs",
        setsReps: "4 x 8–10",
        equipmentId: "concrete_barbells",
        unitIndex: 1,
        animType: "rdls",
        mannequinPose: { position: [-2.3, 0.0, 2.95], rotationY: 0.2 },
        cameraOffset: [2.3, 1.5, 2.3],
        targetOffset: [0, 0.85, 0],
        cue: "Soft knee bend; push hips straight back keeping bar close to shins."
      },
      {
        id: "bulgarian_split_squats",
        name: "Low-Bar Bulgarian Split Squats",
        setsReps: "3 x 10 / leg",
        equipmentId: "low_anchor_bar",
        unitIndex: 1,
        animType: "bulgarian_split_squats",
        mannequinPose: { position: [2.95, 0.12, 1.68], rotationY: 0 },
        cameraOffset: [2.4, 1.6, 2.3],
        targetOffset: [0, 0.75, -0.25],
        cue: "Rear foot resting on the blue bar; drop back knee straight down under hips."
      },
      {
        id: "tire_flips",
        name: "Giant Tractor Tire Flips",
        setsReps: "4 x 6 flips",
        equipmentId: "giant_tractor_tire",
        animType: "tire_flips",
        mannequinPose: { position: [6.8, 0.0, -0.98], rotationY: Math.PI },
        cameraOffset: [3.2, 1.8, 3.1],
        targetOffset: [0, 0.6, -0.5],
        cue: "Chest tight to the tread, drive with legs and hips, then push over."
      },
      {
        id: "rig_leg_press",
        name: "Multi-Rig Side Leg Press",
        setsReps: "3 x 12–15",
        equipmentId: "multi_station_rig",
        animType: "rig_leg_press",
        mannequinPose: { position: [-1.18, 0.12, -1.35], rotationY: Math.PI / 2 },
        cameraOffset: [-2.4, 1.7, 2.5],
        targetOffset: [0.35, 1.0, 0],
        cue: "Press through heels on the twin pedals without locking knees."
      },
      {
        id: "calf_raises",
        name: "Standing Dumbbell Calf Raises",
        setsReps: "4 x 15–20",
        equipmentId: "concrete_dumbbells",
        unitIndex: 3,
        animType: "calf_raises",
        mannequinPose: { position: [-3.9, 0.0, -0.5], rotationY: 0 },
        cameraOffset: [2.1, 1.4, 2.2],
        targetOffset: [0, 0.8, 0],
        cue: "Hold dumbbells at sides; rise high onto balls of feet and control the lower."
      },
      {
        id: "hanging_leg_raises",
        name: "Monkey Bar Hanging Leg Raises",
        setsReps: "3 x 12–15",
        equipmentId: "monkey_bars",
        animType: "hanging_leg_raises",
        mannequinPose: { position: [4.6, 0.12, -5.8], rotationY: 0 },
        cameraOffset: [2.8, 1.9, 3.0],
        targetOffset: [0, 1.45, 0],
        cue: "Hang steady without swinging; curl pelvis up to bring legs past 90°."
      },
      {
        id: "oblique_side_bends",
        name: "Bucket Oblique Side Bends",
        setsReps: "3 x 12 / side",
        equipmentId: "diy_bucket_kettlebell",
        animType: "oblique_side_bends",
        mannequinPose: { position: [3.75, 0.12, 0.25], rotationY: Math.PI },
        cameraOffset: [2.2, 1.5, 2.3],
        targetOffset: [0, 0.95, 0],
        cue: "Hold concrete bucket at your side; dip laterally and pull upright with obliques."
      },
      {
        id: "air_walker_strides",
        name: "Air Walker Conditioning Strides",
        setsReps: "1 x 5 min",
        equipmentId: "elliptical_air_walker",
        animType: "air_walker_strides",
        mannequinPose: { position: [-2.2, 0.12, 2.1], rotationY: 0.35 },
        cameraOffset: [2.5, 1.6, 2.5],
        targetOffset: [0, 0.95, 0],
        cue: "Keep torso tall and glide smoothly with opposite arm-leg rhythm."
      },
      {
        id: "truck_tire_jumps",
        name: "Truck Tire Box Jumps",
        setsReps: "3 x 10",
        equipmentId: "medium_truck_tires",
        unitIndex: 0,
        animType: "truck_tire_jumps",
        mannequinPose: { position: [4.5, 0.0, 2.43], rotationY: Math.PI },
        cameraOffset: [2.6, 1.6, 2.7],
        targetOffset: [0, 0.7, -0.4],
        cue: "Swing arms, explode onto the truck tire rim, land softly in athletic stance."
      }
    ]
  }
];
