// Portfolio content. Edit here; the page renders everything from this object.
window.PORTFOLIO = {
  "profile": {
    "name": "David Harris",
    "tagline": "Exercise Science student. I like understanding how the body works, and building software on the side.",
    "links": [
      {
        "label": "github.com/parse-nip",
        "href": "https://github.com/parse-nip"
      },
      {
        "label": "agentfirst.software",
        "href": "https://agentfirst.software"
      }
    ]
  },
  "about": "I'm an Exercise Science student. This portfolio collects my class work in anatomy and sports nutrition, my certifications, and the projects I build outside class.",
  "experience": [
    {
      "id": "exp-agentfirst",
      "title": "Co-Founder & Product Engineer, AgentFirst",
      "period": {
        "start": "2025-11",
        "end": "2026-02",
        "label": "Nov 2025 — Feb 2026"
      },
      "description": "Built an open-source SDK that lets AI agents send and receive payments using stablecoins. I designed the developer API and built the payment integration."
    },
    {
      "id": "exp-edtech",
      "title": "Co-Founder & Product Engineer, coding education platform",
      "period": {
        "start": "2025-11",
        "end": null,
        "label": "Nov 2025 — present"
      },
      "description": "Built an AI coding platform for schools with Next.js, TypeScript, and FastAPI. Talked with teachers to decide what to build, and handled early conversations with schools and coding centers."
    },
    {
      "id": "exp-fintech-intern",
      "title": "Software Developer Intern",
      "period": {
        "start": "2025-11",
        "end": "2026-05",
        "label": "Nov 2025 — May 2026"
      },
      "description": "Built financial calculators in Python and wrote tests for them with FastAPI."
    },
    {
      "id": "exp-community",
      "title": "Discord Automation Lead & Moderator",
      "period": {
        "start": "2025-03",
        "end": "2025-09",
        "label": "Mar 2025 — Sep 2025"
      },
      "description": "First moderator of a large Discord server. Built bots that took over a lot of the manual moderation."
    }
  ],
  "education": [
    {
      "id": "edu-exsci",
      "title": "Exercise Science",
      "details": [
        "Current major. Switched from Computer Science."
      ]
    }
  ],
  "certifications": [
    {
      "id": "cert-bls",
      "title": "BLS (CPR & AED)",
      "issuer": "American Heart Association"
    }
  ],
  "schoolWork": [
    {
      "id": "sw-skeletal-muscles",
      "title": "Skeletal Muscles: Head, Neck, Thorax, Abdomen",
      "course": "Anatomy & Physiology",
      "kind": "Group presentation (2 people), 29 slides",
      "summary": "We identified 29 muscles on the classroom anatomy models, photographed and labeled each one, and listed its action, origin, and insertion. Click a muscle to see our photo and notes.",
      "muscles": [
        {
          "id": "frontalis",
          "name": "Frontalis",
          "region": "Head",
          "action": [
            "Elevation of eyebrows",
            "Creases skin of forehead",
            "Moves scalp forward (works with occipitalis muscle)"
          ],
          "origin": [
            "Epicranial aponeurosis"
          ],
          "insertion": [
            "Skin of eyebrow and forehead",
            "Blends with orbicularis oculi muscle"
          ],
          "photo": "img/muscles/frontalis.jpg",
          "pin": {
            "x": 50.0,
            "y": 18.0
          },
          "thumb": "img/muscles/thumbs/frontalis.jpg"
        },
        {
          "id": "orbicularis-oculi",
          "name": "Orbicularis oculi",
          "region": "Head",
          "action": [
            "Closes eyelids",
            "Compresses lacrimal sac"
          ],
          "origin": [
            "Medial palpebral ligament",
            "Frontal process of maxilla",
            "Lacrimal bone"
          ],
          "insertion": [
            "Skin around orbit",
            "Tarsal plates of eyelids"
          ],
          "photo": "img/muscles/orbicularis-oculi.jpg",
          "pin": {
            "x": 38.0,
            "y": 34.0
          },
          "thumb": "img/muscles/thumbs/orbicularis-oculi.jpg"
        },
        {
          "id": "nasalis",
          "name": "Nasalis",
          "region": "Head",
          "action": [
            "Widen naris (flares nostril)"
          ],
          "origin": [
            "Maxilla"
          ],
          "insertion": [
            "Alar cartilage (of nose)"
          ],
          "photo": "img/muscles/nasalis.jpg",
          "pin": {
            "x": 52.0,
            "y": 38.0
          },
          "thumb": "img/muscles/thumbs/nasalis.jpg"
        },
        {
          "id": "orbicularis-oris",
          "name": "Orbicularis oris",
          "region": "Head",
          "action": [
            "Closes lips",
            "Protrudes lips (pucker)"
          ],
          "origin": [
            "Skin around mouth",
            "Mandible (midline)",
            "Maxilla (midline)"
          ],
          "insertion": [
            "Lips",
            "Interdigitation with fibers from opposite side"
          ],
          "photo": "img/muscles/orbicularis-oris.jpg",
          "pin": {
            "x": 50.0,
            "y": 47.0
          },
          "thumb": "img/muscles/thumbs/orbicularis-oris.jpg"
        },
        {
          "id": "zygomaticus-major",
          "name": "Zygomaticus major",
          "region": "Head",
          "action": [
            "Elevates angle of mouth",
            "Retracts angle of mouth (smile)"
          ],
          "origin": [
            "Zygomatic bone"
          ],
          "insertion": [
            "Angle of mouth",
            "Blends with orbicularis oris"
          ],
          "photo": "img/muscles/zygomaticus-major.jpg",
          "pin": {
            "x": 66.0,
            "y": 42.0
          },
          "thumb": "img/muscles/thumbs/zygomaticus-major.jpg"
        },
        {
          "id": "zygomaticus-minor",
          "name": "Zygomaticus minor",
          "region": "Head",
          "action": [
            "Elevates upper lip"
          ],
          "origin": [
            "Zygomatic bone"
          ],
          "insertion": [
            "Skin of upper lip",
            "Muscle of upper lip"
          ],
          "photo": "img/muscles/zygomaticus-minor.jpg",
          "pin": {
            "x": 66.0,
            "y": 36.0
          },
          "thumb": "img/muscles/thumbs/zygomaticus-minor.jpg"
        },
        {
          "id": "depressor-anguli-oris",
          "name": "Depressor anguli oris",
          "region": "Head",
          "action": [
            "Depresses angle of mouth (frown)"
          ],
          "origin": [
            "Oblique line of mandible"
          ],
          "insertion": [
            "Skin at angle of mouth",
            "Muscle at angle of mouth"
          ],
          "photo": "img/muscles/depressor-anguli-oris.jpg",
          "pin": {
            "x": 56.0,
            "y": 52.0
          },
          "thumb": "img/muscles/thumbs/depressor-anguli-oris.jpg"
        },
        {
          "id": "buccinator",
          "name": "Buccinator",
          "region": "Head",
          "action": [
            "Compresses cheek against teeth",
            "Holds food between teeth",
            "Helps chewing and blowing"
          ],
          "origin": [
            "Alveolar processes of maxilla and mandible",
            "Pterygomandibular raphe"
          ],
          "insertion": [
            "Orbicularis oris at angle of mouth"
          ],
          "photo": "img/muscles/buccinator.jpg",
          "pin": {
            "x": 52.0,
            "y": 50.0
          },
          "thumb": "img/muscles/thumbs/buccinator.jpg"
        },
        {
          "id": "temporalis",
          "name": "Temporalis",
          "region": "Head",
          "action": [
            "Elevates mandible",
            "Retracts mandible"
          ],
          "origin": [
            "Temporal fossa"
          ],
          "insertion": [
            "Coronoid process",
            "Anterior ramus of mandible"
          ],
          "photo": "img/muscles/temporalis.jpg",
          "pin": {
            "x": 42.0,
            "y": 28.0
          },
          "thumb": "img/muscles/thumbs/temporalis.jpg"
        },
        {
          "id": "masseter",
          "name": "Masseter",
          "region": "Head",
          "action": [
            "Elevates mandible"
          ],
          "origin": [
            "Zygomatic arch"
          ],
          "insertion": [
            "Lateral surface of mandibular ramus",
            "Angle of mandible"
          ],
          "photo": "img/muscles/masseter.jpg",
          "pin": {
            "x": 40.0,
            "y": 58.0
          },
          "thumb": "img/muscles/thumbs/masseter.jpg"
        },
        {
          "id": "occipitalis",
          "name": "Occipitalis",
          "region": "Head",
          "action": [
            "Pulls scalp backward",
            "Tenses galea aponeurotica"
          ],
          "origin": [
            "Occipital bone",
            "Mastoid process of temporal bone"
          ],
          "insertion": [
            "Galea aponeurotica"
          ],
          "photo": "img/muscles/occipitalis.jpg",
          "pin": {
            "x": 22.0,
            "y": 33.0
          },
          "thumb": "img/muscles/thumbs/occipitalis.jpg"
        },
        {
          "id": "platysma",
          "name": "Platysma",
          "region": "Neck",
          "action": [
            "Depresses mandible and lower lip",
            "Tenses skin of neck"
          ],
          "origin": [
            "Fascia over pectoralis major and deltoid"
          ],
          "insertion": [
            "Inferior border of mandible",
            "Skin at corner of mouth"
          ],
          "photo": "img/muscles/platysma.jpg",
          "pin": {
            "x": 38.0,
            "y": 55.0
          },
          "thumb": "img/muscles/thumbs/platysma.jpg"
        },
        {
          "id": "sternocleidomastoid",
          "name": "Sternocleidomastoid",
          "region": "Neck",
          "action": [
            "Flexes neck",
            "Rotates head to opposite side",
            "Extends head (both sides together)"
          ],
          "origin": [
            "Manubrium of sternum",
            "Medial clavicle"
          ],
          "insertion": [
            "Mastoid process of temporal bone",
            "Superior nuchal line"
          ],
          "photo": "img/muscles/sternocleidomastoid.jpg",
          "pin": {
            "x": 62.0,
            "y": 50.0
          },
          "thumb": "img/muscles/thumbs/sternocleidomastoid.jpg"
        },
        {
          "id": "sternohyoid",
          "name": "Sternohyoid",
          "region": "Neck",
          "action": [
            "Depresses hyoid bone"
          ],
          "origin": [
            "Manubrium",
            "Medial end of clavicle"
          ],
          "insertion": [
            "Body of hyoid bone"
          ],
          "photo": "img/muscles/sternohyoid.jpg",
          "pin": {
            "x": 48.0,
            "y": 30.0
          },
          "thumb": "img/muscles/thumbs/sternohyoid.jpg"
        },
        {
          "id": "scalenes",
          "name": "Scalenes",
          "region": "Neck",
          "action": [
            "Elevates ribs 1-2",
            "Flexes neck"
          ],
          "origin": [
            "Transverse processes of C3-C7"
          ],
          "insertion": [
            "Ribs 1 and 2"
          ],
          "photo": "img/muscles/scalenes.jpg",
          "pin": {
            "x": 42.0,
            "y": 32.0
          },
          "thumb": "img/muscles/thumbs/scalenes.jpg"
        },
        {
          "id": "splenius-capitis",
          "name": "Splenius capitis",
          "region": "Neck",
          "action": [
            "Extends head and neck",
            "Rotates head to same side"
          ],
          "origin": [
            "Spinous processes C7-T3",
            "Ligamentum nuchae"
          ],
          "insertion": [
            "Mastoid process of temporal bone",
            "Superior nuchal line"
          ],
          "photo": "img/muscles/splenius-capitis.jpg",
          "pin": {
            "x": 55.0,
            "y": 45.0
          },
          "thumb": "img/muscles/thumbs/splenius-capitis.jpg"
        },
        {
          "id": "semispinalis-capitis",
          "name": "Semispinalis capitis",
          "region": "Neck",
          "action": [
            "Extends head",
            "Rotates head to opposite side"
          ],
          "origin": [
            "Transverse processes C7-T6"
          ],
          "insertion": [
            "Occipital bone between nuchal lines"
          ],
          "photo": "img/muscles/semispinalis-capitis.jpg",
          "pin": {
            "x": 40.0,
            "y": 45.0
          },
          "thumb": "img/muscles/thumbs/semispinalis-capitis.jpg"
        },
        {
          "id": "pectoralis-major",
          "name": "Pectoralis major",
          "region": "Thorax",
          "action": [
            "Adducts humerus",
            "Medially rotates humerus",
            "Flexes humerus"
          ],
          "origin": [
            "Medial clavicle",
            "Sternum",
            "Costal cartilages of ribs 1-6"
          ],
          "insertion": [
            "Intertubercular groove of humerus"
          ],
          "photo": "img/muscles/pectoralis-major.jpg",
          "pin": {
            "x": 70.0,
            "y": 25.0
          },
          "thumb": "img/muscles/thumbs/pectoralis-major.jpg"
        },
        {
          "id": "pectoralis-minor",
          "name": "Pectoralis minor",
          "region": "Thorax",
          "action": [
            "Depresses scapula",
            "Protracts scapula"
          ],
          "origin": [
            "Ribs 3-5"
          ],
          "insertion": [
            "Coracoid process of scapula"
          ],
          "photo": "img/muscles/pectoralis-minor.jpg",
          "pin": {
            "x": 32.0,
            "y": 22.0
          },
          "thumb": "img/muscles/thumbs/pectoralis-minor.jpg"
        },
        {
          "id": "external-intercostals",
          "name": "External intercostals",
          "region": "Thorax",
          "action": [
            "Elevate ribs (inhalation)"
          ],
          "origin": [
            "Inferior border of rib above"
          ],
          "insertion": [
            "Superior border of rib below"
          ],
          "photo": "img/muscles/external-intercostals.jpg",
          "pin": {
            "x": 36.0,
            "y": 24.0
          },
          "thumb": "img/muscles/thumbs/external-intercostals.jpg"
        },
        {
          "id": "internal-intercostals",
          "name": "Internal intercostals",
          "region": "Thorax",
          "action": [
            "Depress ribs (forced exhalation)"
          ],
          "origin": [
            "Costal groove of rib above"
          ],
          "insertion": [
            "Superior border of rib below"
          ],
          "photo": "img/muscles/internal-intercostals.jpg",
          "pin": {
            "x": 42.0,
            "y": 22.0
          },
          "thumb": "img/muscles/thumbs/internal-intercostals.jpg"
        },
        {
          "id": "serratus-anterior",
          "name": "Serratus anterior",
          "region": "Thorax",
          "action": [
            "Protracts scapula",
            "Rotates scapula upward",
            "Holds scapula against thoracic wall"
          ],
          "origin": [
            "Outer surfaces of ribs 1-8"
          ],
          "insertion": [
            "Medial border of scapula"
          ],
          "photo": "img/muscles/serratus-anterior.jpg",
          "pin": {
            "x": 27.0,
            "y": 25.0
          },
          "thumb": "img/muscles/thumbs/serratus-anterior.jpg"
        },
        {
          "id": "diaphragm",
          "name": "Diaphragm",
          "region": "Thorax",
          "action": [
            "Main muscle of inhalation",
            "Flattens to enlarge thoracic cavity"
          ],
          "origin": [
            "Xiphoid process",
            "Ribs 7-12",
            "Lumbar vertebrae L1-L3"
          ],
          "insertion": [
            "Central tendon"
          ],
          "photo": "img/muscles/diaphragm.jpg",
          "pin": {
            "x": 50.0,
            "y": 56.0
          },
          "thumb": "img/muscles/thumbs/diaphragm.jpg"
        },
        {
          "id": "rectus-abdominis",
          "name": "Rectus abdominis",
          "region": "Abdomen",
          "action": [
            "Flexes trunk",
            "Compresses abdomen"
          ],
          "origin": [
            "Pubic symphysis",
            "Pubic crest"
          ],
          "insertion": [
            "Xiphoid process",
            "Costal cartilages of ribs 5-7"
          ],
          "photo": "img/muscles/rectus-abdominis.jpg",
          "pin": {
            "x": 45.0,
            "y": 65.0
          },
          "thumb": "img/muscles/thumbs/rectus-abdominis.jpg"
        },
        {
          "id": "external-abdominal-obliques",
          "name": "External abdominal obliques",
          "region": "Abdomen",
          "action": [
            "Flexes trunk",
            "Rotates trunk to opposite side",
            "Compresses abdomen"
          ],
          "origin": [
            "Outer surfaces of ribs 5-12"
          ],
          "insertion": [
            "Linea alba",
            "Iliac crest",
            "Pubic tubercle"
          ],
          "photo": "img/muscles/external-abdominal-obliques.jpg",
          "pin": {
            "x": 22.0,
            "y": 50.0
          },
          "thumb": "img/muscles/thumbs/external-abdominal-obliques.jpg"
        },
        {
          "id": "internal-abdominal-obliques",
          "name": "Internal abdominal obliques",
          "region": "Abdomen",
          "action": [
            "Flexes trunk",
            "Rotates trunk to same side",
            "Compresses abdomen"
          ],
          "origin": [
            "Thoracolumbar fascia",
            "Iliac crest",
            "Inguinal ligament"
          ],
          "insertion": [
            "Ribs 10-12",
            "Linea alba"
          ],
          "photo": "img/muscles/internal-abdominal-obliques.jpg",
          "pin": {
            "x": 76.0,
            "y": 68.0
          },
          "thumb": "img/muscles/thumbs/internal-abdominal-obliques.jpg"
        },
        {
          "id": "transversus-abdominis",
          "name": "Transversus abdominis",
          "region": "Abdomen",
          "action": [
            "Compresses abdominal contents",
            "Stabilizes trunk"
          ],
          "origin": [
            "Costal cartilages 7-12",
            "Thoracolumbar fascia",
            "Iliac crest"
          ],
          "insertion": [
            "Linea alba",
            "Pubic crest"
          ],
          "photo": "img/muscles/transversus-abdominis.jpg",
          "pin": {
            "x": 42.0,
            "y": 48.0
          },
          "thumb": "img/muscles/thumbs/transversus-abdominis.jpg"
        },
        {
          "id": "anterior-rectus-sheath",
          "name": "Anterior rectus sheath",
          "region": "Abdomen",
          "action": [
            "Encloses and supports rectus abdominis"
          ],
          "origin": [
            "Aponeuroses of external and internal obliques"
          ],
          "insertion": [
            "Linea alba",
            "Pubic crest"
          ],
          "photo": "img/muscles/anterior-rectus-sheath.jpg",
          "pin": {
            "x": 55.0,
            "y": 50.0
          },
          "thumb": "img/muscles/thumbs/anterior-rectus-sheath.jpg"
        },
        {
          "id": "linea-alba",
          "name": "Linea alba",
          "region": "Abdomen",
          "action": [
            "Connects left and right abdominal muscles"
          ],
          "origin": [
            "Xiphoid process"
          ],
          "insertion": [
            "Pubic symphysis"
          ],
          "photo": "img/muscles/linea-alba.jpg",
          "pin": {
            "x": 52.0,
            "y": 45.0
          },
          "thumb": "img/muscles/thumbs/linea-alba.jpg"
        }
      ]
    },
    {
      "id": "sw-sports-nutrition",
      "title": "Meal plans for an athlete client",
      "course": "Sports Nutrition",
      "kind": "Client project, final part",
      "summary": "I set calorie and macro targets for an athlete who trains twice a day, then wrote a full meal plan for a training day and a rest day. Every meal lists its calories and macros in grams.",
      "targets": [
        {
          "label": "Calories",
          "value": "~3,550 kcal training · ~3,050 kcal rest"
        },
        {
          "label": "Protein",
          "value": "1.8 g/kg ≈ 150 g"
        },
        {
          "label": "Carbs",
          "value": "6 g/kg ≈ 500 g"
        },
        {
          "label": "Fat",
          "value": "1.21 g/kg ≈ 100 g"
        }
      ],
      "foodSources": [
        {
          "macro": "Protein",
          "foods": [
            "Chicken",
            "Milk",
            "String cheese",
            "Greek yogurt",
            "Eggs",
            "Salmon",
            "Nuts"
          ]
        },
        {
          "macro": "Carbs",
          "foods": [
            "Oats",
            "Brown rice",
            "Lentils",
            "Wholegrain bread",
            "Pasta",
            "Beans",
            "Bananas"
          ]
        },
        {
          "macro": "Fat",
          "foods": [
            "Avocados",
            "Olive oil",
            "Nuts",
            "Seeds",
            "Salmon",
            "Peanut butter"
          ]
        }
      ],
      "days": [
        {
          "id": "training",
          "label": "Training day",
          "note": "Two sessions: 9:00 AM and 3:30 PM",
          "meals": [
            {
              "time": "7:30 AM",
              "name": "Pre-workout breakfast",
              "foods": [
                "2 slices wholegrain toast",
                "1 tbsp honey",
                "1 banana",
                "1 cup 2% milk"
              ],
              "kcal": 453,
              "protein": 17,
              "carbs": 83,
              "fat": 7,
              "note": "Light, carb-heavy"
            },
            {
              "time": "9:00 AM",
              "name": "Morning workout",
              "foods": [
                "20 oz Gatorade"
              ],
              "kcal": 140,
              "protein": 0,
              "carbs": 36,
              "fat": 0,
              "note": "During training"
            },
            {
              "time": "10:45 AM",
              "name": "Post-workout meal",
              "foods": [
                "1/2 cup oats, cooked",
                "1 cup plain Greek yogurt",
                "1 banana",
                "2 scrambled eggs"
              ],
              "kcal": 537,
              "protein": 42,
              "carbs": 63,
              "fat": 14
            },
            {
              "time": "1:00 PM",
              "name": "Lunch",
              "foods": [
                "3 oz grilled chicken breast",
                "2 cups wholegrain pasta",
                "1 tbsp olive oil"
              ],
              "kcal": 607,
              "protein": 41,
              "carbs": 74,
              "fat": 18
            },
            {
              "time": "2:30 PM",
              "name": "Pre-workout snack",
              "foods": [
                "1 medium apple",
                "2 rice cakes + 1 tbsp honey"
              ],
              "kcal": 229,
              "protein": 2,
              "carbs": 57,
              "fat": 1
            },
            {
              "time": "3:30 PM",
              "name": "Afternoon workout",
              "foods": [
                "20 oz Gatorade"
              ],
              "kcal": 140,
              "protein": 0,
              "carbs": 36,
              "fat": 0,
              "note": "During training"
            },
            {
              "time": "5:15 PM",
              "name": "Recovery snack",
              "foods": [
                "16 oz low-fat chocolate milk"
              ],
              "kcal": 316,
              "protein": 17,
              "carbs": 52,
              "fat": 5,
              "note": "Carb-heavy"
            },
            {
              "time": "7:00 PM",
              "name": "Dinner",
              "foods": [
                "4 oz salmon",
                "1 cup brown rice",
                "1/2 cup lentils",
                "1 cup broccoli",
                "1 tbsp olive oil"
              ],
              "kcal": 740,
              "protein": 42,
              "carbs": 77,
              "fat": 30
            },
            {
              "time": "9:00 PM",
              "name": "Evening snack",
              "foods": [
                "1 slice wholegrain toast",
                "2 tbsp peanut butter",
                "1 cup 2% milk"
              ],
              "kcal": 393,
              "protein": 19,
              "carbs": 32,
              "fat": 22,
              "note": "Protein before bed"
            }
          ],
          "total": {
            "kcal": 3555,
            "protein": 180,
            "carbs": 510,
            "fat": 97
          }
        },
        {
          "id": "rest",
          "label": "Rest day",
          "note": "Lower carbs, similar protein",
          "meals": [
            {
              "time": "Morning",
              "name": "Breakfast",
              "foods": [
                "1 cup oats cooked in 1 cup 2% milk",
                "1 banana",
                "2 tbsp peanut butter",
                "2 scrambled eggs"
              ],
              "kcal": 868,
              "protein": 40,
              "carbs": 101,
              "fat": 36
            },
            {
              "time": "Mid-morning",
              "name": "Snack",
              "foods": [
                "1 cup plain Greek yogurt",
                "1 cup mixed berries",
                "1 tbsp honey"
              ],
              "kcal": 283,
              "protein": 24,
              "carbs": 46,
              "fat": 1
            },
            {
              "time": "Midday",
              "name": "Lunch",
              "foods": [
                "4 oz grilled chicken breast",
                "1.5 cups brown rice",
                "1/2 cup black beans",
                "1/2 avocado",
                "Salsa"
              ],
              "kcal": 805,
              "protein": 52,
              "carbs": 102,
              "fat": 22,
              "note": "Chicken burrito bowl"
            },
            {
              "time": "Afternoon",
              "name": "Snack",
              "foods": [
                "1 medium apple",
                "1 oz almonds",
                "1 string cheese"
              ],
              "kcal": 339,
              "protein": 14,
              "carbs": 32,
              "fat": 20
            },
            {
              "time": "Evening",
              "name": "Dinner",
              "foods": [
                "5 oz baked salmon",
                "1 medium sweet potato",
                "1 cup brown rice",
                "1 cup steamed broccoli"
              ],
              "kcal": 745,
              "protein": 44,
              "carbs": 98,
              "fat": 21
            }
          ],
          "total": {
            "kcal": 3040,
            "protein": 174,
            "carbs": 379,
            "fat": 100
          }
        }
      ],
      "document": {
        "pdf": "docs/meal-plans/sports-nutrition-meal-plans.pdf",
        "pages": [
          "docs/meal-plans/page-1.jpg",
          "docs/meal-plans/page-2.jpg",
          "docs/meal-plans/page-3.jpg",
          "docs/meal-plans/page-4.jpg",
          "docs/meal-plans/page-5.jpg"
        ],
        "label": "Sports Nutrition Meal Plans (PDF)"
      }
    }
  ],
  "developing": [
    {
      "id": "dev-anatomy",
      "area": "Anatomy & Physiology",
      "done": [
        "Head, neck, thorax, and abdomen muscles",
        "Upper and lower limb muscles"
      ],
      "next": "How muscle groups work together in common lifts."
    },
    {
      "id": "dev-nutrition",
      "area": "Sports Nutrition",
      "done": [
        "Calorie and macro targets for an athlete",
        "Training-day and rest-day meal plans"
      ],
      "next": "Hydration and recovery plans for different sports."
    }
  ],
  "projects": [
    {
      "id": "proj-noogle",
      "name": "Noogle (2026)",
      "description": "Search engine for NFT collections. You can search images with text, using OpenAI CLIP."
    },
    {
      "id": "proj-yieldforgood",
      "name": "YieldForGood (2025)",
      "description": "Charity protocol where donors keep their money and the interest it earns goes to the cause."
    },
    {
      "id": "proj-greetlypro",
      "name": "GreetlyPro (2025)",
      "description": "AI phone receptionist for hair salons that books appointments into the calendar."
    }
  ],
  "skills": [
    "Exercise Science: Anatomy & physiology, muscle actions / origins / insertions, BLS (CPR & AED)",
    "Languages: Python, TypeScript",
    "Frontend: React, Next.js, HTML/CSS",
    "Backend: FastAPI, Node.js",
    "AI/ML: LLM pipelines, voice agents (Vapi), RAG",
    "Data: Redis, PostgreSQL",
    "Other: Web3"
  ],
  "strengths": [
    {
      "id": "str-ship",
      "title": "Finishing projects",
      "detail": "I'd rather ship something small than plan something big."
    },
    {
      "id": "str-learn",
      "title": "Learning by doing",
      "detail": "Everything I know about programming I learned by building things."
    },
    {
      "id": "str-users",
      "title": "Asking users",
      "detail": "I talk to the people who'll use something before deciding what to build."
    }
  ],
  "growth": [
    {
      "id": "grow-focus",
      "weakness": "I take on too many projects at once.",
      "plan": "Two active projects per term, max."
    },
    {
      "id": "grow-docs",
      "weakness": "I write less than I build.",
      "plan": "A short write-up after every lab and project."
    },
    {
      "id": "grow-present",
      "weakness": "I don't present out loud much.",
      "plan": "Present one project per semester."
    }
  ],
  "extracurriculars": [
    {
      "id": "ec-swim",
      "title": "Swim team",
      "detail": "Member of the swim team."
    },
    {
      "id": "ec-tech-exec",
      "title": "Tech Executive, student computing society",
      "detail": "2025 to present."
    },
    {
      "id": "ec-side",
      "title": "Side projects",
      "detail": "Building small apps and tools in my free time."
    }
  ],
  "goals": [
    {
      "id": "goal-school",
      "horizon": "This year",
      "goal": "Do well in my Exercise Science core classes."
    },
    {
      "id": "goal-near",
      "horizon": "Next 2 years",
      "goal": "Get hands-on hours in a gym, clinic, or athletic training setting."
    },
    {
      "id": "goal-career",
      "horizon": "Career",
      "goal": "Work on fitness and health tools that use both exercise science and software."
    }
  ],
  "contact": [
    {
      "label": "GitHub",
      "value": "@parse-nip",
      "href": "https://github.com/parse-nip"
    },
    {
      "label": "AgentFirst",
      "value": "agentfirst.software",
      "href": "https://agentfirst.software"
    }
  ]
};
