import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌿 Seeding Client Sanctuary CMS defaults...')

  // 1. Dinacharya Routine Items (global defaults)
  const existingRoutine = await prisma.sanctuaryRoutineItem.count({ where: { userId: null } })
  if (existingRoutine === 0) {
    await prisma.sanctuaryRoutineItem.createMany({
      data: [
        { period: 'morning', title: 'Wake up before Sunrise', timeLabel: '6:00 AM', description: 'Brahma Muhurta is the ideal time for spiritual practices and clarity.', sortOrder: 1 },
        { period: 'morning', title: 'Tongue Scraping', timeLabel: '6:15 AM', description: 'Removes toxins (Ama) accumulated overnight and stimulates digestion.', sortOrder: 2 },
        { period: 'morning', title: 'Oil Pulling (Gandusha)', timeLabel: '6:20 AM', description: 'Strengthens teeth and gums while detoxifying the oral cavity.', sortOrder: 3 },
        { period: 'morning', title: 'Morning Meditation', timeLabel: '6:45 AM', description: '15 minutes of silent reflection to ground your energy for the day.', sortOrder: 4 },
        { period: 'afternoon', title: 'Largest Meal of the Day', timeLabel: '12:30 PM', description: 'Agni (digestive fire) is strongest when the sun is at its peak.', sortOrder: 5 },
        { period: 'afternoon', title: 'Short Walk', timeLabel: '1:15 PM', description: '100 steps after eating to aid digestion and prevent lethargy.', sortOrder: 6 },
        { period: 'evening', title: 'Light Dinner', timeLabel: '7:00 PM', description: 'Eat at least 3 hours before sleep to ensure proper digestion.', sortOrder: 7 },
        { period: 'evening', title: 'Digital Detox', timeLabel: '9:00 PM', description: 'Turn off screens to allow the nervous system to settle.', sortOrder: 8 },
        { period: 'evening', title: 'Warm Milk with Nutmeg', timeLabel: '9:30 PM', description: 'Promotes deep, restful sleep and calms Vata dosha.', sortOrder: 9 },
      ],
    })
    console.log('  ✓ Seeded 9 global Dinacharya routine items')
  }

  // 2. Ayurvedic Food Guides (global dosha + universal guidelines)
  const existingFood = await prisma.sanctuaryFoodGuide.count({ where: { userId: null } })
  if (existingFood === 0) {
    await prisma.sanctuaryFoodGuide.createMany({
      data: [
        {
          dosha: 'Vata',
          title: 'Vata Dosha',
          subtitle: 'Grounding, warm, and nourishing foods to calm movement and anxiety.',
          favorItems: ['Warm, cooked foods', 'Sweet fruits', 'Ghee & oils', 'Root vegetables', 'Warm milk', 'Sesame seeds'],
          avoidItems: ['Raw vegetables', 'Cold drinks', 'Dry snacks', 'Caffeine', 'Carbonated drinks'],
          sortOrder: 1,
        },
        {
          dosha: 'Pitta',
          title: 'Pitta Dosha',
          subtitle: 'Cooling, soothing, and hydrating foods to balance heat and intensity.',
          favorItems: ['Cooling foods', 'Sweet fruits', 'Leafy greens', 'Coconut', 'Cucumber', 'Mint & coriander'],
          avoidItems: ['Spicy food', 'Fried food', 'Alcohol', 'Fermented foods', 'Red meat', 'Vinegar'],
          sortOrder: 2,
        },
        {
          dosha: 'Kapha',
          title: 'Kapha Dosha',
          subtitle: 'Light, warm, and gently spiced foods to awaken sluggish energy.',
          favorItems: ['Light, dry foods', 'Spices', 'Honey', 'Legumes', 'Bitter greens', 'Warm drinks'],
          avoidItems: ['Heavy dairy', 'Fried food', 'Cold foods', 'Sweets', 'Red meat', 'Salty food'],
          sortOrder: 3,
        },
        {
          dosha: 'Universal',
          title: 'Ahara — The First Pillar of Healing',
          subtitle: 'In Ayurveda, food is medicine. What you eat, when you eat, and how you eat directly impacts your dosha balance, digestive fire (Agni), and overall vitality.',
          guidelines: [
            'Eat your largest meal at midday when Agni is strongest',
            'Sit down and eat in a calm, distraction-free environment',
            'Eat only when you feel genuine hunger',
            'Leave 1/3 of stomach empty — for Agni to work',
            'Avoid ice-cold beverages with meals',
            'Allow 3–4 hours between meals for digestion',
            'Favour fresh, seasonal, and locally grown produce',
            "Cook with love — consciousness affects the food's quality",
          ],
          sortOrder: 4,
        },
      ],
    })
    console.log('  ✓ Seeded 4 global Ayurvedic food guides')
  }

  // 3. Sanctuary Resources (articles & audio rituals)
  const existingResources = await prisma.sanctuaryResource.count({ where: { userId: null } })
  if (existingResources === 0) {
    await prisma.sanctuaryResource.createMany({
      data: [
        {
          type: 'article',
          title: 'Decoupling Nervous Tension: A Somatic Guide',
          category: 'somatic',
          description: 'How traumatic shields store stress in muscular structures and how to release them.',
          durationLabel: '5 min read',
          chakraTag: 'root',
          sortOrder: 1,
        },
        {
          type: 'article',
          title: 'Unlocking Energetic Alignment & Chakra Flow',
          category: 'energy',
          description: 'Understanding the psychological and physical blockages holding your alignment.',
          durationLabel: '8 min read',
          chakraTag: 'heart',
          sortOrder: 2,
        },
        {
          type: 'audio',
          title: 'Vagus Nerve & Solar Plexus Breath Activation',
          category: 'breathwork',
          description: 'Vagus nerve stimulations directing flow through the throat and solar plexus.',
          durationLabel: '12 mins',
          chakraTag: 'solar_plexus',
          sortOrder: 3,
        },
      ],
    })
    console.log('  ✓ Seeded 3 global Sanctuary resources')
  }

  console.log('✅ Client Sanctuary CMS seeding complete!')
}

main()
  .catch((e) => {
    console.error('❌ Sanctuary seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
