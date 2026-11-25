// AutoDraft Authentic Cinema Studio / CinePrompt Default Data & Preset Generator

export const CINEMA_VOICES = [
  { id: 'rohan', name: 'Rohan', lang: 'Hindi / English', gender: 'Male', style: 'Warm Storyteller', sampleText: 'Long ago, in the sacred river valley, the ancient chime echoed across the dawn mist.' },
  { id: 'priya', name: 'Priya', lang: 'Hindi / English', gender: 'Female', style: 'Expressive Drama', sampleText: 'Deepak, look at the temple walls. The sacred symbols are beginning to awaken.' },
  { id: 'kabir', name: 'Kabir', lang: 'Hindi', gender: 'Male', style: 'Elder Sage', sampleText: 'Listen closely, my child. The river remembers every song sung by our ancestors.' },
  { id: 'sarah', name: 'Sarah', lang: 'English', gender: 'Female', style: 'Cinematic Narration', sampleText: 'In a world forgotten by time, an ancient artifact held the key to ultimate illumination.' },
  { id: 'david', name: 'David', lang: 'English', gender: 'Male', style: 'Deep Dramatic', sampleText: 'The crossing would test his courage, but the sacred flame could not be extinguished.' },
  { id: 'marcus', name: 'Marcus', lang: 'English', gender: 'Male', style: 'Epic Movie Trailer', sampleText: 'This summer, discover the untold legend of the river temple. One hero will rise.' }
];

export const RESOLUTION_OPTIONS = [
  { value: "480", label: "480p", lowCost: true, credits: 5 },
  { value: "720", label: "720p", lowCost: false, credits: 10 },
  { value: "1080", label: "1080p", lowCost: false, credits: 15 }
];

export const CAMERA_SHOTS = [
  "Wide Shot",
  "Close Up",
  "Medium Two-Shot",
  "Tracking Shot",
  "Over-the-Shoulder",
  "Dramatic Low Angle",
  "Extreme Wide",
  "Aerial Drone Pan",
  "Crane Pullback"
];

export const CAMERA_ANGLES = [
  "Low Angle",
  "Eye Level",
  "High Angle",
  "Dutch Angle",
  "Front View",
  "Panoramic",
  "Bird's Eye View"
];

export const INITIAL_CINEMA_PROJECT = {
  id: "cine-proj-sacred-river",
  title: "The Sacred River Legend: Awakening of the Chime",
  prompt: "An Indian warrior prince ventures across a sacred river to find a glowing ancient temple at sunset, 4k cinematic cartoon animation",
  aspectRatio: "16:9",
  durationMinutes: 2,
  quality: "1080p (HD)",
  storyMode: "Dialogue",
  styleTemplateId: 2000335,
  styleTemplateTitle: "Village Style",
  voiceId: "rohan",
  script: {
    title: "The Sacred River Legend: Awakening of the Chime",
    synopsis: "Deep inside the sacred river valley, Deepak hears the echo of an ancient chime from temple ruins across misty waters. As dawn breaks, he embarks on an unforgettable quest with temple priestess Elara to awaken the ceremonial bells and illuminate the harvest festival.",
    duration: "2m Duration",
    wordCount: "840 words",
    acts: [
      { id: 1, title: "Act I: The River Call", text: "Early morning bells resound across the thatched roofs. Deepak stands by the embankment as the sacred river reveals a mysterious golden shimmer." },
      { id: 2, title: "Act II: Journey Through the Mist", text: "Navigating the tranquil woods, Deepak encounters ancient ruins that echo with stories of the river elders. Elara reveals the ancient temple inscriptions." },
      { id: 3, title: "Act III: The Festival of Bells", text: "Deepak strikes the ceremonial bell, lighting up the entire valley with floating lanterns and joyous celebration." }
    ]
  },
  characters: [
    {
      id: "deepak",
      name: "Deepak",
      role: "Protagonist / Villager",
      consistency: 0.98,
      voice: "Rohan",
      img: "https://assets.autodraft.kr/canvas-animations/characters/deepak/Idle.png",
      frontImg: "https://assets.autodraft.kr/canvas-animations/characters/deepak/Idle.png",
      sideImg: "https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp",
      angle34Img: "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
      desc: "Determined young villager with courage and deep respect for sacred traditions."
    },
    {
      id: "elara",
      name: "Elara",
      role: "Temple Priestess",
      consistency: 0.96,
      voice: "Priya",
      img: "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
      frontImg: "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
      sideImg: "https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp",
      angle34Img: "https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp",
      desc: "Guardian of the sacred river shrine who knows the ancient forgotten songs."
    },
    {
      id: "kabir",
      name: "Kabir",
      role: "Elder Sage",
      consistency: 0.99,
      voice: "Kabir",
      img: "https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp",
      frontImg: "https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp",
      sideImg: "https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp",
      angle34Img: "https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp",
      desc: "Wise village elder who preserves the folklore and oral history of the valley."
    }
  ],
  chapters: [
    {
      id: "chap-1",
      title: "Chapter 1: The Sacred Call",
      scenes: [
        {
          id: "c-sc-1",
          seq: 1,
          title: "Embankment at Dawn",
          desc: "Deepak approaches the riverbank as golden mist rises from the calm water.",
          scenePrompt: "A serene Indian riverbank at dawn with a wooden jetty, dense banyan trees in golden mist, cartoon 3D cinematic style, 8k masterpiece",
          videoPrompt: "Gentle camera push-in through golden mist toward a young villager standing on a wooden pier by the river",
          narration: "Before the sun had cleared the eastern hills, the river whispered its earliest secret.",
          dialogues: [
            { subject: "Deepak", emotion: "Curious", dialogue: "The water... it glows with the chime again." }
          ],
          camera: "Wide Shot",
          angle: "Low Angle",
          duration: "5.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        },
        {
          id: "c-sc-2",
          seq: 2,
          title: "The Glowing Embers",
          desc: "Close-up of the ancient carved stone temple bell pulsing with faint golden light.",
          scenePrompt: "Close-up of an ornate bronze temple bell with intricate Sanskrit carvings glowing warmly in the morning light, photorealistic cartoon render",
          videoPrompt: "Slow macro orbit around ancient bronze bell as faint sapphire and amber glyphs illuminate",
          narration: "For three generations, no one had dared touch the chime of the river shrine.",
          dialogues: [
            { subject: "Deepak", emotion: "Awe", dialogue: "It feels warm, as if it has been waiting for someone." }
          ],
          camera: "Close Up",
          angle: "Eye Level",
          duration: "4.5s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        },
        {
          id: "c-sc-3",
          seq: 3,
          title: "Departure into Forest",
          desc: "Deepak turns towards the dense banyan tree forest with a wooden walking staff.",
          scenePrompt: "Deepak walking into a lush tropical forest trail surrounded by glowing fireflies and sunlight rays filtering through thick canopy",
          videoPrompt: "Tracking shot behind Deepak walking steadily along a mossy woodland trail as leaves drift in the breeze",
          narration: "With only the elder's blessings and an old compass, his journey into the deep forest began.",
          dialogues: [
            { subject: "Deepak", emotion: "Determined", dialogue: "I will find the shrine before night falls." }
          ],
          camera: "Tracking Shot",
          angle: "Wide Angle",
          duration: "5.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp",
          videoUrl: "https://ovh-assets.autodraft.kr/ad-studio-preview-1.3x.mp4",
          mediaMode: "video",
          videoResolution: "720",
          imageStatus: "Ready",
          videoStatus: "Ready"
        }
      ]
    },
    {
      id: "chap-2",
      title: "Chapter 2: The Temple Ruins",
      scenes: [
        {
          id: "c-sc-4",
          seq: 4,
          title: "Meeting Elara",
          desc: "Elara greets Deepak at the stone steps of the temple with an ornate oil lamp.",
          scenePrompt: "An ancient mossy stone temple staircase in the jungle, a graceful priestess holding an ornate brass diya greeting a traveler",
          videoPrompt: "Eye-level medium two-shot as priestess steps down stone stairs and extends a warm lantern toward traveler",
          narration: "At the threshold of the lost shrine stood Elara, the keeper of sacred fire.",
          dialogues: [
            { subject: "Elara", emotion: "Serene", dialogue: "You heard the river call, traveler. Enter before the mist rises." }
          ],
          camera: "Medium Two-Shot",
          angle: "Front View",
          duration: "6.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        },
        {
          id: "c-sc-5",
          seq: 5,
          title: "The Inscription Unveiled",
          desc: "The ancient runes on the wall illuminate with vibrant sapphire blue rays.",
          scenePrompt: "Carved stone wall inside ancient sanctum sanctorum glowing with crystalline blue and gold geometric patterns",
          videoPrompt: "Low-angle pan across luminous relief carvings on stone altar wall casting dynamic blue highlights",
          narration: "The walls remembered the prophecy: when the chime sounds twice, darkness recedes.",
          dialogues: [
            { subject: "Elara", emotion: "Focused", dialogue: "Read the verses carved by the first artisans." }
          ],
          camera: "Over-the-Shoulder",
          angle: "Dutch Angle",
          duration: "4.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        },
        {
          id: "c-sc-6",
          seq: 6,
          title: "Sounding the Chime",
          desc: "Deepak strikes the ceremonial bell, sending ripples across the entire valley.",
          scenePrompt: "Heroic youth raising wooden mallet striking massive golden bronze temple bell emitting visible acoustic golden ripples",
          videoPrompt: "Dramatic slow-motion impact as mallet strikes bell, emitting vibrant shockwave of light through temple chamber",
          narration: "With one clear stroke, the slumber of a century was broken.",
          dialogues: [
            { subject: "Deepak", emotion: "Triumphant", dialogue: "Let the valley awaken!" }
          ],
          camera: "Dramatic Low Angle",
          angle: "Low Angle",
          duration: "5.5s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        }
      ]
    },
    {
      id: "chap-3",
      title: "Chapter 3: The Festival of Lights",
      scenes: [
        {
          id: "c-sc-7",
          seq: 7,
          title: "Village Illuminates",
          desc: "Every home across the river illuminates with earthen diyas and colorful paper lanterns.",
          scenePrompt: "Panoramic night shot of riverside Indian village with hundreds of glowing terracotta lamps and floating paper lanterns on calm water",
          videoPrompt: "Crane pullback over picturesque village riverbank as lamps ignite house by house in a wave of warm amber light",
          narration: "From rooftop to embankment, the valley responded with light.",
          dialogues: [
            { subject: "Kabir", emotion: "Joyful", dialogue: "The chime has sung! Bring out the festival lanterns!" }
          ],
          camera: "Extreme Wide",
          angle: "Panoramic",
          duration: "7.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp",
          videoUrl: "https://ovh-assets.autodraft.kr/ad-studio-preview-1.3x.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        },
        {
          id: "c-sc-8",
          seq: 8,
          title: "Celebration Dance",
          desc: "Villagers celebrate in a joyful circle dance accompanied by dholak drums.",
          scenePrompt: "Vibrant festival courtyard with dancers in traditional colorful attire celebrating under string lights, joyous energy",
          videoPrompt: "Dynamic circular camera tracking around festive dancers with festive dhol drums and sparkling confetti",
          narration: "Fear was forgotten; in its place was music that would carry into the morning.",
          dialogues: [
            { subject: "Elara", emotion: "Delighted", dialogue: "Our people have reclaimed their song." }
          ],
          camera: "Dynamic Pan",
          angle: "Medium Shot",
          duration: "5.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/8.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        },
        {
          id: "c-sc-9",
          seq: 9,
          title: "River Glow Finale",
          desc: "Camera pulls back into starry sky as hundreds of floating lamps drift downriver.",
          scenePrompt: "Epic cinematic wide shot looking down from starry Milky Way sky as river of gold lanterns winds through dark mountains",
          videoPrompt: "High-altitude crane pull-up from river of floating diyas into starfield as main theme music swells to a finale",
          narration: "And so the river flowed onward, bearing the light of a new dawn.",
          dialogues: [
            { subject: "Deepak", emotion: "Peaceful", dialogue: "The river never forgets." }
          ],
          camera: "Crane Pullback",
          angle: "High Angle",
          duration: "8.0s",
          img: "https://assets.autodraft.in/custom-models/CM2000335/templates/9.webp",
          videoUrl: "https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4",
          mediaMode: "video",
          videoResolution: "1080",
          imageStatus: "Ready",
          videoStatus: "Ready"
        }
      ]
    }
  ]
};

// Generates an authentic dynamic project tailored to user prompt, style, and duration
export function generateDynamicCinemaProject({ prompt, durationMinutes = 2, aspectRatio = "16:9", styleTemplateId = 2000335, voiceId = "rohan" }) {
  const cleanPrompt = prompt.trim();
  const title = cleanPrompt.length > 40 ? `${cleanPrompt.slice(0, 38)}...` : cleanPrompt;
  const numScenes = Math.max(6, Math.min(15, Math.round(durationMinutes * 3.5)));
  const scenesPerChapter = Math.ceil(numScenes / 3);

  const samplePlates = [
    "https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/8.webp",
    "https://assets.autodraft.in/custom-models/CM2000335/templates/9.webp"
  ];

  const videoPool = [
    "https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4",
    "https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4",
    "https://ovh-assets.autodraft.kr/ad-studio-preview-1.3x.mp4"
  ];

  const chapters = [
    {
      id: "chap-1",
      title: "Chapter 1: The Inciting Incident",
      scenes: []
    },
    {
      id: "chap-2",
      title: "Chapter 2: The Rising Journey",
      scenes: []
    },
    {
      id: "chap-3",
      title: "Chapter 3: The Climax & Resolution",
      scenes: []
    }
  ];

  let seqCounter = 1;
  chapters.forEach((chap, cIdx) => {
    for (let i = 0; i < scenesPerChapter; i++) {
      const seq = seqCounter++;
      const plate = samplePlates[(seq - 1) % samplePlates.length];
      const video = videoPool[(seq - 1) % videoPool.length];
      const shot = CAMERA_SHOTS[(seq - 1) % CAMERA_SHOTS.length];
      const angle = CAMERA_ANGLES[(seq - 1) % CAMERA_ANGLES.length];
      
      chap.scenes.push({
        id: `c-sc-${seq}-${Date.now()}`,
        seq,
        title: `Sequence ${seq}: ${cIdx === 0 ? 'Discovery' : cIdx === 1 ? 'Confrontation' : 'Resolution'} Beat ${i + 1}`,
        desc: `Visual scene reflecting: "${cleanPrompt.slice(0, 60)}..." captured with ${shot.toLowerCase()} at ${angle.toLowerCase()}.`,
        scenePrompt: `${cleanPrompt}, Sequence ${seq}, dramatic lighting, 8k cinematic masterpiece, style id ${styleTemplateId}`,
        videoPrompt: `Smooth cinematic camera movement, ${shot.toLowerCase()} transitioning with subtle ambient environmental motion`,
        narration: `The story deepens as Sequence ${seq} unfolds across the unfolding landscape.`,
        dialogues: [
          { subject: "Hero", emotion: "Determined", dialogue: `Every step brings us closer to unraveling the mystery of the journey.` }
        ],
        camera: shot,
        angle: angle,
        duration: "5.0s",
        img: plate,
        videoUrl: video,
        mediaMode: "video",
        videoResolution: "1080",
        imageStatus: "Ready",
        videoStatus: "Ready"
      });
    }
  });

  return {
    id: `cine-proj-${Date.now()}`,
    title: `Film: ${title}`,
    prompt: cleanPrompt,
    aspectRatio,
    durationMinutes,
    quality: "1080p (HD)",
    storyMode: "Dialogue",
    styleTemplateId,
    voiceId,
    script: {
      title: `Film: ${title}`,
      synopsis: `An extraordinary journey inspired by: "${cleanPrompt}". Over ${durationMinutes} minutes across 3 interconnected chapters, heroes confront ancient obstacles and discover truth in a breathtaking cinematic style.`,
      duration: `${durationMinutes}m Duration`,
      wordCount: `${durationMinutes * 420} words`,
      acts: [
        { id: 1, title: "Act I: Departure & Awakening", text: `The narrative establishes world atmosphere and introduces the core objective rooted in ${cleanPrompt.slice(0, 40)}.` },
        { id: 2, title: "Act II: The Great Trials", text: `Allies encounter unpredictable challenges and discover essential revelations about their quest.` },
        { id: 3, title: "Act III: Triumphant Resolution", text: `A breathtaking climax brings full circle fulfillment, illuminating the entire realm.` }
      ]
    },
    characters: INITIAL_CINEMA_PROJECT.characters,
    chapters
  };
}

export const PRESET_STORIES = [
  {
    id: "preset-river",
    label: "Sacred River Legend",
    genre: "Indian Village Folk",
    prompt: "An Indian warrior prince ventures across a sacred river to find a glowing ancient temple at sunset, 4k cinematic cartoon animation",
    duration: 2,
    aspect: "16:9",
    styleId: 2000335,
    voiceId: "rohan"
  },
  {
    id: "preset-cyberpunk",
    label: "Cyberpunk Neo-Mumbai",
    genre: "Sci-Fi Thriller",
    prompt: "A renegade hacker navigates neon-lit alleyways of futuristic Mumbai during heavy rain, chased by robotic drones with glowing cyan optics, anime aesthetic, 8k",
    duration: 3,
    aspect: "16:9",
    styleId: 2000348,
    voiceId: "priya"
  },
  {
    id: "preset-forest",
    label: "Enchanted Forest Realm",
    genre: "3D Animation / Shorts",
    prompt: "A curious village girl discovers a hidden gateway of glowing luminescent flora and friendly mythical creatures under a starry moonlit sky, 3d pixar animation style",
    duration: 1,
    aspect: "9:16",
    styleId: 2000402,
    voiceId: "sarah"
  }
];

