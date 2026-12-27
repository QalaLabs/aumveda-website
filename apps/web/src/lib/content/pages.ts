// Website copy. Edit the words here; pages, meta tags, schema and sitemaps read from this file.
import type { ContentSection, Faq } from './types'

export interface GuidePageContent {
  slug: string
  path: string
  title: string
  h1: string
  metaTitle: string
  metaDescription: string
  lede: string
  answer: string
  sections: ContentSection[]
  faqs: Faq[]
}

export const GUIDE_PAGES: GuidePageContent[] = [
  {
    "slug": "learn",
    "path": "/training",
    "title": "Learn With Us",
    "h1": "Learn Tarot, Sound Healing and Breathwork",
    "metaTitle": "Learn Tarot, Sound Healing and Breathwork",
    "metaDescription": "AUMVEDA is opening interest lists to learn tarot reading, sound healing and breathwork facilitation in Delhi and online. See who each is for.",
    "lede": "We teach what we practise. Tell us which one you want to learn, and we will write to you when a batch is planned.",
    "answer": "AUMVEDA teaches tarot card reading, sound healing and breathwork facilitation. Join an interest list by contacting us with the subject you want. Before you pay anything, you will get the teacher's name, dates, hours, format, fee and what any certificate does and does not allow.",
    "sections": [
      {
        "heading": "Choose a subject",
        "html": "<ul><li><a href=\"/training/tarot\">Tarot card reading</a>: read a spread honestly and without frightening anyone.</li><li><a href=\"/training/sound-healing\">Sound healing</a>: hold a restful sound session safely.</li><li><a href=\"/training/breathwork-facilitation\">Breathwork certification</a>: 40 hours in three levels.</li></ul>"
      },
      {
        "heading": "What you will know before you pay",
        "html": "<ul><li>Who teaches it.</li><li>Dates, total hours and whether it is in Delhi or online.</li><li>The fee and the refund terms.</li><li>What the certificate means. A course certificate is not a licence to treat illness.</li></ul>"
      },
      {
        "heading": "Also of interest",
        "html": "<p>Astrology, numerology, face reading and hypnosis. Tell us which, and we will say if a batch is planned.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Is there a fixed batch date?",
        "a": "Not yet. Dates are shared with people on the interest list first."
      },
      {
        "q": "Does joining the list cost anything?",
        "a": "No. It only tells us you are interested."
      }
    ]
  },
  {
    "slug": "tarot",
    "path": "/training/tarot",
    "title": "Learn Tarot Card Reading",
    "h1": "Learn Tarot Card Reading",
    "metaTitle": "Tarot Card Reading Course in Delhi and Online",
    "metaDescription": "Join the interest list to learn tarot card reading with AUMVEDA in Delhi or online: card meanings, spreads, honest reading and clear ethics.",
    "lede": "Learning tarot is less about memorising 78 cards and more about asking good questions and saying only what helps.",
    "answer": "AUMVEDA is taking interest for a tarot card reading course. It is meant for beginners and for people who read for friends and want more structure. Dates, hours, fee, teacher and certificate details are shared before you pay. Join by contacting us.",
    "sections": [
      {
        "heading": "Who it is for",
        "html": "<p>Beginners, self-taught readers and anyone who wants to read responsibly.</p>"
      },
      {
        "heading": "What we plan to cover",
        "html": "<ul><li>The 22 major and 56 minor cards.</li><li>Simple spreads for one clear question.</li><li>Reading without predicting illness, death or legal outcomes.</li><li>Consent, privacy and knowing when to refer someone to a professional.</li></ul>"
      },
      {
        "heading": "Join the interest list",
        "html": "<p><a href=\"/contact?service=learn-tarot\">Send us a note</a> with your name and whether you prefer Delhi or online.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Do I need to be intuitive already?",
        "a": "No. Attention and practice matter more."
      },
      {
        "q": "Which deck should I buy?",
        "a": "Wait for the first class. We will tell you which deck we teach with."
      }
    ]
  },
  {
    "slug": "sound-healing",
    "path": "/training/sound-healing",
    "title": "Learn Sound Healing",
    "h1": "Learn Sound Healing",
    "metaTitle": "Sound Healing Course in Delhi: Interest List",
    "metaDescription": "Join the interest list to learn sound healing with AUMVEDA: playing singing bowls, pacing a session, safety screening and what not to claim.",
    "lede": "A good sound session is quiet, unhurried and safe. That takes practice more than equipment.",
    "answer": "AUMVEDA is taking interest for a sound healing course for people who want to hold restful sessions. It suits yoga teachers, coaches and curious beginners. Dates, hours, fee, teacher and certificate details are shared before you pay. No course certificate is a medical licence.",
    "sections": [
      {
        "heading": "Who it is for",
        "html": "<p>Yoga and wellness teachers, coaches and beginners who want to learn with care.</p>"
      },
      {
        "heading": "What we plan to cover",
        "html": "<ul><li>Playing and caring for singing bowls and chimes.</li><li>Volume, pacing and silence.</li><li>Health questions to ask before a session, and who should not attend.</li><li>Honest words: rest and relaxation, not cures.</li></ul>"
      },
      {
        "heading": "Join the interest list",
        "html": "<p><a href=\"/contact?service=learn-sound-healing\">Send us a note</a> with your experience so far.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Do I need my own bowls?",
        "a": "Not to join the list. We will say what to bring before you pay."
      },
      {
        "q": "Do I need a music background?",
        "a": "No."
      }
    ]
  },
  {
    "slug": "breathwork-facilitation",
    "path": "/training/breathwork-facilitation",
    "title": "Breathwork Certification",
    "h1": "Breathwork Certification: 40 Hours, Three Levels",
    "metaTitle": "Breathwork Certification: 40 Hours",
    "metaDescription": "AUMVEDA's 40-hour breathwork certification: 30 hours of training, 10 supervised hours and 15 modules in three levels. Join the interest list.",
    "lede": "For working professionals and serious practitioners who want to guide others safely, starting with their own regulation.",
    "answer": "The AUMVEDA Breathwork Certification is a 40-hour course: 30 hours of core training and 10 hours of supervised practice and case work, in three levels and 15 modules. Level 3 is by invitation after Levels 1 and 2. Dates, fee, teacher and what the certificate allows are shared before you pay.",
    "sections": [
      {
        "heading": "Level 1: nervous system and breath foundations",
        "html": "<ul><li>Nervous system literacy.</li><li>Functional breathing basics.</li><li>Breath for emotional regulation.</li><li>Breath for sleep and recovery.</li><li>Using breath in daily life.</li></ul>"
      },
      {
        "heading": "Level 2: functional breathing and resilience",
        "html": "<ul><li>Breath as core support.</li><li>Posture and stress holding patterns.</li><li>Breath, energy and vitality.</li><li>Stress tolerance and emotional strength.</li><li>Client work and ethics.</li></ul>"
      },
      {
        "heading": "Level 3: advanced practice, by invitation",
        "html": "<ul><li>Subtle body awareness.</li><li>Gentle, non-forceful kundalini-informed practices.</li><li>Chakra meditation.</li><li>Expanded states, approached responsibly.</li><li>Integration and professional maturity.</li></ul>"
      },
      {
        "heading": "Safety and limits",
        "html": "<p>Health screening comes first. A course certificate is not a medical or psychology qualification and does not permit anyone to treat illness.</p>"
      },
      {
        "heading": "Join the interest list",
        "html": "<p><a href=\"/contact?service=learn-breathwork\">Send us a note</a> with your background.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can a complete beginner join?",
        "a": "Ask us. A few weeks of personal practice helps a lot."
      },
      {
        "q": "Is Level 3 open to everyone?",
        "a": "No. It is by invitation and needs Levels 1 and 2 first."
      }
    ]
  },
  {
    "slug": "daily-dose",
    "path": "/daily-dose",
    "title": "Daily Dose",
    "h1": "Your Daily Dose of Healing",
    "metaTitle": "Daily Dose: A Small Practice for Every Day",
    "metaDescription": "Seven short practices, one for each day of the week: breathing, reflection, a change at home, a kinder sentence, a card, sound and planning.",
    "lede": "Two to five minutes. One practice a day. No sign-up needed.",
    "answer": "The Daily Dose is one short practice for each day of the week: a breath on Monday, a pattern question on Tuesday, a home change on Wednesday, a relationship phrase on Thursday, a card on Friday, five minutes of sound on Saturday and a week-ahead reflection on Sunday.",
    "sections": [
      {
        "heading": "Monday: breathe",
        "html": "<p>Breathe in for four and out for six, ten times. Stop if you feel dizzy.</p>"
      },
      {
        "heading": "Tuesday: notice a pattern",
        "html": "<p>Ask: \"What did I do again this week that I said I would not?\" Write one line, without scolding yourself.</p>"
      },
      {
        "heading": "Wednesday: change one thing at home",
        "html": "<p>Clear one surface near your front door or bed. Notice how the room feels.</p>"
      },
      {
        "heading": "Thursday: try one phrase",
        "html": "<p>\"Help me understand what you meant.\" Say it once before you defend yourself.</p>"
      },
      {
        "heading": "Friday: card of the week",
        "html": "<p>Pull one tarot or oracle card, or choose one word. Ask what it brings up, not what it predicts.</p>"
      },
      {
        "heading": "Saturday: listen",
        "html": "<p>Sit for five minutes and follow one sound until it fades, then pick the next.</p>"
      },
      {
        "heading": "Sunday: look ahead",
        "html": "<p>Write the one thing that matters most this week and one thing you can leave.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can I do them in any order?",
        "a": "Yes. Pick the one that fits today."
      },
      {
        "q": "Is this therapy?",
        "a": "No. It is a small habit for reflection and rest. See a professional if you are struggling."
      }
    ]
  },
  {
    "slug": "safety",
    "path": "/safety",
    "title": "Safety and Limits",
    "h1": "Safety and the Limits of Our Work",
    "metaTitle": "Safety, Limits and Where to Get Urgent Help",
    "metaDescription": "What AUMVEDA sessions are and are not, when to see a doctor or lawyer first, and Indian numbers to call in an emergency or mental health crisis.",
    "lede": "Please read this before booking, especially if you are going through something heavy.",
    "answer": "AUMVEDA offers wellness, coaching and reflective sessions. They are not medical, psychiatric, legal or financial care and do not replace it. In an emergency in India call 112. For free mental health support call Tele-MANAS on 14416. Tell us about health conditions before any breath, sound or water session.",
    "sections": [
      {
        "heading": "If you need help now",
        "html": "<ul><li>Emergency: 112.</li><li>Tele-MANAS mental health support: 14416.</li></ul>"
      },
      {
        "heading": "Get professional care first if",
        "html": "<ul><li>You have thoughts of harming yourself or someone else.</li><li>You are facing violence or threats.</li><li>You have severe or worsening symptoms, physical or mental.</li></ul>"
      },
      {
        "heading": "Tell us before a session if",
        "html": "<p>You are pregnant, have a heart, lung or seizure condition, a mental health diagnosis, an implant or recent surgery.</p>"
      },
      {
        "heading": "Readings and remedies",
        "html": "<p>Astrology, tarot and similar readings are for reflection. They cannot promise events or outcomes. You never have to buy a remedy.</p>"
      },
      {
        "heading": "Money and cancellations",
        "html": "<p>See our <a href=\"/refund-policy\">refund policy</a> and <a href=\"/terms-of-service\">terms</a>.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can you replace my therapist or doctor?",
        "a": "No. Keep your treatment and tell them what else you are doing."
      },
      {
        "q": "What if I feel unwell during a session?",
        "a": "Say so. You can pause or stop at any time."
      }
    ]
  },
  {
    "slug": "unwind-rewind",
    "path": "/unwind-rewind",
    "title": "Unwind, Rewind and Pause",
    "h1": "Unwind, Rewind and Pause",
    "metaTitle": "Unwind, Rewind and Pause Programme",
    "metaDescription": "AUMVEDA's programme for tired, busy minds: a guided Unwind session, four weeks of daily Rewind practice and Pause retreats away from routine.",
    "lede": "For people who are doing well on paper and cannot switch off. Start with one session, then build the habit.",
    "answer": "Unwind, Rewind and Pause is AUMVEDA's programme with Sejal Jain. Unwind is a single guided session to settle. Rewind is four weeks of daily practice of 15 to 30 minutes. Pause is time away at a retreat. It supports wellbeing and is not medical or psychological treatment.",
    "sections": [
      {
        "heading": "Unwind: one session to settle",
        "html": "<p>A guided session of one to two hours drawing on breathwork, sound, gentle body work and hypnosis.</p>"
      },
      {
        "heading": "Rewind: four weeks to build the habit",
        "html": "<p>Short daily practices of 15 to 30 minutes, so the calm is something you can find again on an ordinary day.</p>"
      },
      {
        "heading": "Pause: step out of routine",
        "html": "<p>Longer in-person time through our <a href=\"/retreats\">retreats</a>.</p>"
      },
      {
        "heading": "Who it is for",
        "html": "<p>Working professionals and business owners dealing with poor sleep, overthinking, brain fog or a sense of running on empty.</p>"
      },
      {
        "heading": "Before you join",
        "html": "<p>Tell us about health conditions. Read our <a href=\"/safety\">safety page</a>. Never stop medicine without your doctor.</p>"
      },
      {
        "heading": "Start",
        "html": "<p><a href=\"/contact?service=unwind-rewind\">Ask about the next Unwind session</a>. You can also browse the <a href=\"/classes\">classes</a> and try the <a href=\"/thinking-traps\">thinking traps workbook</a>.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Is it online or in person?",
        "a": "Both are possible. Ask us for current options."
      },
      {
        "q": "Do I need experience?",
        "a": "No. Every practice is explained and optional."
      }
    ]
  },
  {
    "slug": "classes",
    "path": "/classes",
    "title": "Classes",
    "h1": "Morning and Evening Classes",
    "metaTitle": "Breathwork, Meditation and Dance Classes",
    "metaDescription": "AUMVEDA's class list: morning and evening flows, breathwork, meditations, yoga nidra, sound, hypnosis, chants and ecstatic dance.",
    "lede": "Fourteen ways to start or end a day. Pick by how you want to feel, and ask us for the current timetable.",
    "answer": "AUMVEDA's classes include a Morning Flow, an Evening Flow, several breathwork and meditation styles, yoga nidra, sound healing, deep relaxation with hypnosis, body chants and ecstatic dance. Ask for the current timetable and fees. Faster breathing classes need a health check first.",
    "sections": [
      {
        "heading": "To start the day",
        "html": "<ul><li><strong>Morning Flow</strong>: wake the body and set a direction.</li><li><strong>Active Conscious Breathwork</strong>: energising, attentive breathing.</li><li><strong>Chakra Meditation</strong>: a guided focus through seven centres.</li><li><strong>Future Visualisation</strong>: picture what you are working towards.</li></ul>"
      },
      {
        "heading": "To close the day",
        "html": "<ul><li><strong>Evening Flow</strong>: let the day go.</li><li><strong>Yoga Nidra</strong>: guided rest, lying down.</li><li><strong>Deep Relaxation with Hypnosis</strong>: calm, focused suggestion.</li><li><strong>Healing via Sounds</strong>: listen and rest.</li><li><strong>Reset Your Nervous System</strong>: slow grounding practices.</li></ul>"
      },
      {
        "heading": "To move and release",
        "html": "<ul><li><strong>Ecstatic Dance</strong>: free movement, no steps to learn.</li><li><strong>Body Chants</strong>: using your own voice.</li><li><strong>Kundalini Meditation</strong>: gentle movement, breath and stillness.</li><li><strong>Quantum Jump Meditation</strong>: an imaginative meditation on change.</li><li><strong>Shamanic and 9D Breathwork</strong>: longer, more intense sessions, only after screening.</li></ul>"
      },
      {
        "heading": "Before intense breathwork",
        "html": "<p>Do not join if you are pregnant or have heart disease, epilepsy, a serious mental health condition or recent surgery, unless your doctor agrees. See <a href=\"/safety\">safety</a>.</p>"
      },
      {
        "heading": "Ask for the timetable",
        "html": "<p><a href=\"/contact?service=classes\">Send us a note</a>.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can I drop in once?",
        "a": "Ask us about single classes and passes."
      },
      {
        "q": "Which class is best for sleep?",
        "a": "Try Yoga Nidra or the Evening Flow first."
      }
    ]
  },
  {
    "slug": "workshops",
    "path": "/workshops",
    "title": "Workshops",
    "h1": "Two to Three Hour Workshops",
    "metaTitle": "Hypnosis, Self-Worth and CBT Workshops",
    "metaDescription": "Short AUMVEDA workshops in self-hypnosis, self-worth, CBT-based reframing and calming your nervous system, for individuals and groups.",
    "lede": "One topic, a few hours, something you can use the same week.",
    "answer": "AUMVEDA offers workshops of two to three hours on self-hypnosis, working with your subconscious habits, self-worth, settling your nervous system and CBT-based reframing. They suit individuals, friends and teams. Dates and fees are shared on request. They are educational and not therapy.",
    "sections": [
      {
        "heading": "Workshop topics",
        "html": "<ul><li><strong>Self-hypnosis</strong>: a simple relaxation and suggestion routine you can repeat.</li><li><strong>Rewire your subconscious mind</strong>: notice automatic habits and rehearse new ones.</li><li><strong>Self-worth</strong>: how you speak to yourself, and a kinder alternative.</li><li><strong>Regulate your nervous system</strong>: breath and grounding you can use at work.</li><li><strong>CBT-based reframing</strong>: catch <a href=\"/thinking-traps\">thinking traps</a> early.</li></ul>"
      },
      {
        "heading": "For groups",
        "html": "<p>Companies can see <a href=\"/retreats/corporate\">corporate wellness</a>.</p>"
      },
      {
        "heading": "Ask for dates",
        "html": "<p><a href=\"/contact?service=workshop\">Send us a note</a> with the topic.</p>"
      }
    ],
    "faqs": [
      {
        "q": "How long is a workshop?",
        "a": "Two to three hours."
      },
      {
        "q": "Can you run one only for our group?",
        "a": "Yes, ask us with your group size and city."
      }
    ]
  },
  {
    "slug": "thinking-traps",
    "path": "/thinking-traps",
    "title": "Thinking Traps Workbook",
    "h1": "Thinking Traps: A Free Self-Reflection Workbook",
    "metaTitle": "Thinking Traps: Free CBT-Style Workbook",
    "metaDescription": "Learn 15 common thinking traps, with examples, and five short exercises to check a thought, find the belief under it and try a new action.",
    "lede": "A thought can feel true because it is loud. Read the list, spot your usual two or three, then try one exercise.",
    "answer": "Thinking traps, also called cognitive distortions, are automatic habits of thought that bend what happened, such as catastrophising, mind reading or all-or-nothing thinking. Write the thought down, list evidence for and against it, and form a fairer version. This workbook is for reflection, not diagnosis.",
    "sections": [
      {
        "heading": "The 15 traps",
        "html": "<ul><li><strong>All-or-nothing</strong>: one missed workout means \"I have no discipline\".</li><li><strong>Catastrophising</strong>: a late reply means \"this is ending\".</li><li><strong>Overgeneralising</strong>: one rejection means \"I always fail\".</li><li><strong>Mind reading</strong>: silence means \"they think I am useless\".</li><li><strong>Mental filter</strong>: one criticism outweighs ten compliments.</li><li><strong>Discounting the positive</strong>: \"anyone could have done it\".</li><li><strong>Emotional reasoning</strong>: \"I feel anxious, so something is wrong\".</li><li><strong>Should statements</strong>: \"I should be further by now\".</li><li><strong>Labelling</strong>: \"I made a mistake\" becomes \"I am a failure\".</li><li><strong>Personalising</strong>: a quiet friend must be your fault.</li><li><strong>Fortune telling</strong>: \"the interview will go badly\".</li><li><strong>Magnifying and minimising</strong>: flaws large, strengths small.</li><li><strong>Control fallacy</strong>: you control nothing, or everything.</li><li><strong>Comparison</strong>: your inside against someone else's highlights.</li><li><strong>Blame</strong>: all the fault on you, or all on them.</li></ul>"
      },
      {
        "heading": "Exercise 1: map the trigger",
        "html": "<p>What happened? What did you think? Rate the feeling from 0 to 100. What did your body want to do?</p>"
      },
      {
        "heading": "Exercise 2: examine the thought",
        "html": "<p>List evidence for and against. What would you say to a friend? Write a fairer version.</p>"
      },
      {
        "heading": "Exercise 3: find the belief",
        "html": "<p>Ask \"If this were true, what would it say about me?\" until you reach the core sentence. Where did you learn it?</p>"
      },
      {
        "heading": "Exercise 4: try the opposite action",
        "html": "<p>Pick one thing you are avoiding. Do a small version and note what happened.</p>"
      },
      {
        "heading": "Exercise 5: weekly review",
        "html": "<p>Which traps came back? Did their strength change after reframing?</p>"
      },
      {
        "heading": "When to get help",
        "html": "<p>If thoughts feel overwhelming or unsafe, see a professional. In India call Tele-MANAS on 14416, or 112 in an emergency. You can also book a <a href=\"/services/cbt-reframing-system\">CBT-based session</a>.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can I print this?",
        "a": "Yes, use your browser's print option."
      },
      {
        "q": "Does spotting a trap make it stop?",
        "a": "Not at once. Noticing it is the first step."
      }
    ]
  }
]
