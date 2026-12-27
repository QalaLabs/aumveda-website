// Website copy. Edit the words here; pages, meta tags, schema and sitemaps read from this file.
import type { ContentSection, Faq } from './types'

export interface RetreatPageContent {
  slug: string
  title: string
  h1: string
  metaTitle: string
  metaDescription: string
  lede: string
  answer: string
  sections: ContentSection[]
  faqs: Faq[]
}

export const RETREAT_PAGES: RetreatPageContent[] = [
  {
    "slug": "hub",
    "title": "Retreats",
    "h1": "Wellness Retreats by AUMVEDA",
    "metaTitle": "Wellness Retreats from Delhi: Open, Family, Team",
    "metaDescription": "AUMVEDA retreats for solo travellers, families and companies, including a four-day Mussoorie retreat on 23 to 26 January 2027. Choose your format.",
    "lede": "Time away with guided practice, good food for thought and room to breathe. Choose the retreat that fits your group.",
    "answer": "AUMVEDA runs retreats for three kinds of groups: open retreats for people travelling alone or with friends, family retreats across ages, and corporate wellness days or offsites. The next open retreat is in Mussoorie from 23 to 26 January 2027.",
    "sections": [
      {
        "heading": "Choose your retreat",
        "html": "<ul><li><a href=\"/retreats/open-group\">Open group retreats</a>: come alone or with a friend.</li><li><a href=\"/retreats/family\">Family retreats</a>: parents, teenagers and grandparents together.</li><li><a href=\"/retreats/corporate\">Corporate retreats</a>: half-day to two-day formats for teams.</li><li><a href=\"/retreats/partner\">Partner retreats</a>: for couples, or a parent and child.</li><li><a href=\"/retreats/birthday-and-friends\">Friends and birthday retreats</a>: celebrate with rest.</li><li><a href=\"/retreats/weekend-reset\">Weekend resets</a>: a short break with one, two or four day passes.</li></ul>"
      },
      {
        "heading": "Next date",
        "html": "<p><a href=\"/retreat/mussoorie/26-jan\">Zindagi Achhi Hai, Mussoorie, 23 to 26 January 2027</a>, three nights and four days.</p>"
      },
      {
        "heading": "What a retreat may include",
        "html": "<p>Guided breathing, sound healing, reflection, gentle movement, music and quiet time. The exact plan depends on the group and venue, and we confirm it in writing.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Do I need experience?",
        "a": "No. Every activity is optional and explained first."
      },
      {
        "q": "Is this medical treatment?",
        "a": "No. Retreats are wellness experiences. Tell us about health needs before booking."
      }
    ]
  },
  {
    "slug": "open-group",
    "title": "Open Group Retreats",
    "h1": "Open Wellness Retreats for Solo Travellers",
    "metaTitle": "Solo-Friendly Wellness Retreats in India",
    "metaDescription": "Come alone and leave knowing people. AUMVEDA open retreats with guided practice and small groups, next in Mussoorie, 23 to 26 January 2027.",
    "lede": "Retreats open to anyone, including people arriving on their own.",
    "answer": "An open group retreat brings together people who book individually. You follow a shared daily plan of guided practice, reflection and rest, and can sit out any activity. AUMVEDA's next open retreat, Zindagi Achhi Hai, is in Mussoorie from 23 to 26 January 2027 for ages 30 to 45.",
    "sections": [
      {
        "heading": "For solo travellers",
        "html": "<ul><li>Introductions are gentle and nobody is asked to share what they do not want to.</li><li>Ask us about room sharing before you book.</li><li>You will get the plan, meeting point and what to pack in advance.</li></ul>"
      },
      {
        "heading": "Questions to settle before paying",
        "html": "<p>Price, deposit, venue, food, room type, travel and refund terms. Ask for them in writing.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Will I feel awkward alone?",
        "a": "Many people feel that way on day one. Group activities are designed to make joining easy."
      },
      {
        "q": "What should I pack?",
        "a": "Warm layers for a hill winter, comfortable clothes and any medicines. We send a list."
      },
      {
        "q": "Can I leave an activity?",
        "a": "Yes, at any time."
      }
    ]
  },
  {
    "slug": "family",
    "title": "Family Retreats",
    "h1": "Family Wellness Retreats",
    "metaTitle": "Family Wellness Retreats from Delhi NCR",
    "metaDescription": "A private retreat for parents, teenagers and grandparents: shared activities, quiet time and calmer conversations. Plan yours with AUMVEDA.",
    "lede": "Time together with something better to do than screens and the usual arguments.",
    "answer": "A family retreat is a private, planned break for one family or a few related households. It mixes shared activities with time apart, suited to different ages. AUMVEDA plans each one around your group, budget and dates, with nobody forced to share private matters.",
    "sections": [
      {
        "heading": "Formats we offer",
        "html": "<ul><li>A single reset session: for example 20 minutes of breathwork meditation, 60 minutes of sound healing and 20 minutes of guided hypnosis.</li><li>Daily practice for the whole company, online and in person, 15 to 30 minutes.</li><li>A four-week programme for high-stress teams, one hour a week.</li><li>A two-day offsite for leaders and teams.</li></ul>"
      },
      {
        "heading": "A sample two-day outline",
        "html": "<ul><li>Day one: arrival, an easy group activity, shared meal, sound session.</li><li>Day two: gentle movement, a family conversation circle, free time, closing.</li></ul>"
      },
      {
        "heading": "What we ask you first",
        "html": "<p>Ages, health and mobility needs, dates, budget, travel distance from Delhi NCR and what you hope changes.</p>"
      },
      {
        "heading": "Privacy and safety",
        "html": "<p>Personal matters stay optional. Children take part only with a parent present. We do not run family sessions where there is abuse or fear at home.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Will teenagers enjoy it?",
        "a": "We choose activities with them in mind and keep talk sessions short."
      },
      {
        "q": "Can elderly parents join?",
        "a": "Yes, with seated options. Tell us about mobility needs."
      },
      {
        "q": "How far ahead should we book?",
        "a": "As early as you can, so we can secure a venue."
      }
    ]
  },
  {
    "slug": "corporate",
    "title": "Corporate Retreats",
    "h1": "Corporate Wellness Retreats and Team Days",
    "metaTitle": "Corporate Wellness Retreats, Delhi NCR",
    "metaDescription": "Half-day, one-day and two-day wellness formats for teams in Delhi NCR: breathing, sound, reflection and clear next steps. Request a proposal.",
    "lede": "A break your team will not dread, with something they can use on Monday.",
    "answer": "A corporate wellness retreat is a facilitated half day, day or overnight offsite for a team. AUMVEDA's formats use breathing, sound, short reflection and practical stress habits, led by Sejal Jain. Participation is voluntary and personal matters are never reported to the employer.",
    "sections": [
      {
        "heading": "Formats",
        "html": "<ul><li>Half day: breathing, a sound session and one habit per person.</li><li>One day: adds team communication and reflection.</li><li>Two days: an offsite with more space and rest.</li></ul>"
      },
      {
        "heading": "To send a proposal we need",
        "html": "<p>Date range, city, headcount, space available, goals and budget. Invoice and tax details are confirmed with the quote.</p>"
      },
      {
        "heading": "For HR",
        "html": "<p>Activities are optional, comfortable clothes are enough, and no medical claims are made.</p>"
      }
    ],
    "faqs": [
      {
        "q": "How many people can join?",
        "a": "Tell us your headcount and we will confirm whether we run one group or several."
      },
      {
        "q": "Can you come to our office?",
        "a": "Yes, short formats can run on site with a quiet room."
      },
      {
        "q": "Is this mental health treatment?",
        "a": "No. For clinical support, use your employee assistance programme or Tele-MANAS on 14416."
      }
    ]
  },
  {
    "slug": "partner",
    "title": "Partner Retreats",
    "h1": "Partner Retreats for Couples and Families of Two",
    "metaTitle": "Couples and Partner Retreats from Delhi",
    "metaDescription": "A private AUMVEDA retreat for two: partners, or a parent and grown child. Time to listen, rest and practise together. Ask for a proposal.",
    "lede": "Time set aside for one relationship, away from screens and chores.",
    "answer": "A partner retreat is private time for two people, such as a couple or a father and son, with guided conversation, breathing, sound and rest. Dates, place and fee are agreed with you. It is not couple therapy or legal mediation, and it is not suitable where there is violence or fear.",
    "sections": [
      {
        "heading": "What it may include",
        "html": "<p>A listening exercise, a shared breathing practice, a sound session, unplanned time and one habit to take home.</p>"
      },
      {
        "heading": "Ask for a proposal",
        "html": "<p><a href=\"/contact?service=retreat\">Tell us</a> who is coming and when.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Is this only for married couples?",
        "a": "No. Any two adults who both want to come."
      },
      {
        "q": "What if we are considering separation?",
        "a": "See [couple mediation](/services/spiritual-couple-mediation) first."
      }
    ]
  },
  {
    "slug": "birthday-and-friends",
    "title": "Friends and Birthday Retreats",
    "h1": "Birthday and Friends Retreats",
    "metaTitle": "Birthday and Friends Wellness Retreats",
    "metaDescription": "Celebrate a birthday, a new year or a kitty party with breathing, sound, movement and good company. Private AUMVEDA retreats for your group.",
    "lede": "A different kind of celebration: rest, laughter and something to remember.",
    "answer": "AUMVEDA arranges private retreats and day gatherings for friends, birthdays and kitty parties, with breathing, sound, movement and relaxation. Your group chooses the pace. Dates, place, group size and fee are confirmed in writing after you enquire.",
    "sections": [
      {
        "heading": "Ideas for your group",
        "html": "<p>A birthday reset to start your year, a kitty party with a sound bath, or a friends' day of dance and rest.</p>"
      },
      {
        "heading": "Ask for a proposal",
        "html": "<p><a href=\"/contact?service=retreat\">Tell us</a> your group size, city and date.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can we have it at our own venue?",
        "a": "Ask us. It depends on space and quiet."
      },
      {
        "q": "Does everyone have to join every activity?",
        "a": "No. Each activity is optional."
      }
    ]
  },
  {
    "slug": "weekend-reset",
    "title": "Weekend Resets",
    "h1": "Weekend Reset Retreats",
    "metaTitle": "Weekend Wellness Reset from Delhi",
    "metaDescription": "Short AUMVEDA weekend resets with one, two and four day pass options: movement, breathwork, sound and rest. Ask for the next date.",
    "lede": "For when a long holiday is not possible and a normal weekend does not rest you.",
    "answer": "A weekend reset is a short AUMVEDA break with movement, breathing, sound and quiet time, planned with one, two or four day pass options. Dates, place and fee are shared when a reset is scheduled. Join the list to hear first.",
    "sections": [
      {
        "heading": "What it may include",
        "html": "<p>Morning and evening flows, a sound session, guided relaxation and free time.</p>"
      },
      {
        "heading": "Hear about the next one",
        "html": "<p><a href=\"/contact?service=retreat\">Send us a note</a>.</p>"
      }
    ],
    "faqs": [
      {
        "q": "Can I come alone?",
        "a": "Yes."
      },
      {
        "q": "Is food and stay included?",
        "a": "Each date lists what is included before you pay."
      }
    ]
  }
]

export const retreatPath = (slug: string) => (slug === 'hub' ? '/retreats' : `/retreats/${slug}`)
