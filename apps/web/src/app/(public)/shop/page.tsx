'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { trackMetaLead } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  ShoppingBag,
  Search,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Package,
  Loader2,
  Eye,
  X,
  Flame,
  Moon,
  Sun,
  Layers,
  HeartHandshake,
  CheckCircle2,
  Zap,
} from 'lucide-react'
import { showSuccess, showError } from '@/utils/toast'
import { useCart } from '@/lib/cart'
import { useCartDrawer } from '@/components/cart/CartDrawer'
import type { ProductView } from '@/lib/product-types'
import { getBundleInfo } from '@/lib/product-types'
import CrystalCanvas3D from '@/components/crystals/CrystalCanvas3D'

const CROSS_SELL_BUNDLES = [
  {
    id: 90001,
    slug: 'bundle-pyrite-somatic-reset',
    title: 'Pyrite Abundance + Executive Somatic Reset',
    subtitle: 'Mineral Grounding × Polyvagal Nervous System De-escalation',
    tag: 'Executive Reset',
    priceCents: 699900,
    priceInr: 6999,
    compareAtPriceCents: 899900,
    compareAtPriceInr: 8999,
    discountPercent: 22,
    serviceType: 'SOMATIC_SEJAL',
    sessionLabel: '60-Min Executive Somatic Reset with Sejal Jain',
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800',
    crystalDescription: 'Natural Raw Pyrite Cluster hand-cut by Jaipur artisans & energized in Delhi for solar plexus grounded authority.',
    sessionDescription: '1:1 60-Minute Somatic & Nervous System Reset with Sejal Jain, resolving executive burnout, silent hyperarousal & fatigue.',
    chakra: 'Solar Plexus (Manipura)',
  },
  {
    id: 90002,
    slug: 'bundle-tourmaline-dual-synergy',
    title: 'Tourmaline Talisman + Dual Synergy Sanctuary',
    subtitle: 'Bio-Field Protection × Mother-Daughter Co-Facilitation',
    tag: 'Master Sanctuary',
    priceCents: 1099900,
    priceInr: 10999,
    compareAtPriceCents: 1399900,
    compareAtPriceInr: 13999,
    discountPercent: 21,
    serviceType: 'DUAL_SYNERGY',
    sessionLabel: '90-Min Dual Synergy Master Session (Archana & Sejal)',
    imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800',
    crystalDescription: 'Consecrated Raw Black Tourmaline & Smoky Quartz from Jaipur masters for dense autonomic stabilization.',
    sessionDescription: '90-Minute co-facilitated session bridging Archana’s Jyotish Mahadasha timing with Sejal’s somatic vagal anchoring.',
    chakra: 'Root (Muladhara)',
  },
  {
    id: 90003,
    slug: 'bundle-amethyst-jyotish-blueprint',
    title: 'Amethyst Intuition + Vedic Natal Blueprint',
    subtitle: 'Third Eye Vision × Karmic Architecture Mapping',
    tag: 'Sacred Lineage',
    priceCents: 699900,
    priceInr: 6999,
    compareAtPriceCents: 899900,
    compareAtPriceInr: 8999,
    discountPercent: 22,
    serviceType: 'ASTROLOGY_ARCHANA',
    sessionLabel: '60-Min Vedic Natal Blueprint with Archana Jain',
    imageUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&q=80&w=800',
    crystalDescription: 'High-vibration deep purple Amethyst geode cluster energized on Archana’s Delhi Vedic altar.',
    sessionDescription: '1:1 60-Minute comprehensive Jyotish astrological reading, directional Vastu review, and karmic timing synthesis.',
    chakra: 'Third Eye (Ajna)',
  },
]

const CHAKRA_FILTERS = [
  'All',
  'Root',
  'Sacral',
  'Solar Plexus',
  'Heart',
  'Throat',
  'Third Eye',
  'Crown'
]

const INTENTION_FILTERS = [
  'All Intentions',
  'Abundance & Wealth',
  'Trauma Healing',
  'Protection & Grounding',
  'Psychic Intuition',
  'Love & Emotional Release'
]

export default function ShopPage() {
  const router = useRouter()
  const [products, setProducts] = useState<ProductView[]>([])
  const [userChakra, setUserChakra] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedChakra, setSelectedChakra] = useState('All')
  const [selectedIntention, setSelectedIntention] = useState('All Intentions')
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'discount'>('featured')
  const [search, setSearch] = useState('')
  const [active3DProduct, setActive3DProduct] = useState<ProductView | null>(null)
  const [notifyProduct, setNotifyProduct] = useState<ProductView | null>(null)
  const [notifyEmail, setNotifyEmail] = useState('')
  const [notifyPhone, setNotifyPhone] = useState('')
  const [notifySubmitting, setNotifySubmitting] = useState(false)

  const { draftId: notifyDraftId, clearDraft: clearNotifyDraft } = useLeadDraft({
    enabled: Boolean(notifyProduct),
    tool: 'restock_alert',
    source: 'shop_sold_out_notify',
    data: {
      email: notifyEmail,
      phone: notifyPhone,
      result: notifyProduct?.title ?? '',
      metadata: notifyProduct
        ? { productId: notifyProduct.id, slug: notifyProduct.slug }
        : undefined,
    },
  })

  const { addItem, totalItems } = useCart()
  const { openCart } = useCartDrawer()

  const handleAddBundle = (bundle: typeof CROSS_SELL_BUNDLES[0]) => {
    addItem({
      productId: bundle.id,
      slug: bundle.slug,
      title: bundle.title,
      priceCents: bundle.priceCents,
      compareAtPriceCents: bundle.compareAtPriceCents,
      imageUrl: bundle.imageUrl,
      inventoryCount: 10,
      productType: 'bundle',
      bundle: {
        serviceType: bundle.serviceType,
        sessionLabel: bundle.sessionLabel,
        bundlePriceCents: bundle.priceCents,
      },
    })
    showSuccess(`${bundle.title} added to sacred cart!`)
    openCart()
  }

  const handleDirectCheckout = (bundle: typeof CROSS_SELL_BUNDLES[0]) => {
    addItem({
      productId: bundle.id,
      slug: bundle.slug,
      title: bundle.title,
      priceCents: bundle.priceCents,
      compareAtPriceCents: bundle.compareAtPriceCents,
      imageUrl: bundle.imageUrl,
      inventoryCount: 10,
      productType: 'bundle',
      bundle: {
        serviceType: bundle.serviceType,
        sessionLabel: bundle.sessionLabel,
        bundlePriceCents: bundle.priceCents,
      },
    })
    router.push('/checkout')
  }

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(async res => {
        if (!res.ok) throw new Error('Failed to load')
        return res.json()
      }),
      fetch('/api/user/chakra').then(async res => {
        if (res.ok) {
          const data = await res.json()
          return data.chakra ?? null
        }
        return null
      }).catch(() => null)
    ])
      .then(([productsData, chakra]) => {
        setProducts(productsData.products ?? [])
        setUserChakra(chakra)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const recommendedProducts = userChakra
    ? products.filter(p =>
        (p.chakraAffinity && p.chakraAffinity.toLowerCase().includes(userChakra.toLowerCase())) ||
        (p.chakraAssociation && p.chakraAssociation.toLowerCase().includes(userChakra.toLowerCase())) ||
        p.tags?.some(t => t.toLowerCase() === userChakra.toLowerCase())
      )
    : products.slice(0, 3)

  const filtered = products
    .filter(p => {
      // Chakra filter
      if (selectedChakra !== 'All') {
        const matchChakra =
          (p.chakraAffinity && p.chakraAffinity.toLowerCase().includes(selectedChakra.toLowerCase())) ||
          (p.chakraAssociation && p.chakraAssociation.toLowerCase().includes(selectedChakra.toLowerCase())) ||
          p.tags?.some(t => t.toLowerCase().includes(selectedChakra.toLowerCase()))
        if (!matchChakra) return false
      }

      // Intention filter
      if (selectedIntention !== 'All Intentions') {
        const keyword = selectedIntention.split(' ')[0].toLowerCase()
        const haystack = `${p.title} ${p.description} ${p.shortDescription ?? ''} ${(p.tags ?? []).join(' ')}`.toLowerCase()
        if (!haystack.includes(keyword)) return false
      }

      // Search query
      if (search) {
        const s = search.toLowerCase()
        const matchSearch =
          p.title.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(s)) ||
          (p.mineralType && p.mineralType.toLowerCase().includes(s))
        if (!matchSearch) return false
      }

      return true
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceCents - b.priceCents
      if (sortBy === 'price-desc') return b.priceCents - a.priceCents
      if (sortBy === 'discount') return (b.discountPercent ?? 0) - (a.discountPercent ?? 0)
      return 0
    })

  const handleAddToCart = (product: ProductView) => {
    if (product.inventoryCount === 0) {
      setNotifyProduct(product)
      return
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      priceCents: product.priceCents,
      compareAtPriceCents: product.compareAtPriceCents,
      imageUrl: product.imageUrl,
      inventoryCount: product.inventoryCount,
      productType: product.productType,
      bundle: getBundleInfo(product.metadata),
    })
    showSuccess(`${product.title} added to sacred cart!`)
    openCart()
  }

  const handleBuyNow = (product: ProductView) => {
    if (product.inventoryCount === 0) {
      setNotifyProduct(product)
      return
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      priceCents: product.priceCents,
      compareAtPriceCents: product.compareAtPriceCents,
      imageUrl: product.imageUrl,
      inventoryCount: product.inventoryCount,
      productType: product.productType,
      bundle: getBundleInfo(product.metadata),
    })
    router.push('/checkout')
  }

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!notifyProduct) return
    setNotifySubmitting(true)
    try {
      const meta = trackMetaLead({
        leadSource: 'shop_sold_out_notify',
        tool: 'restock_alert',
        result: notifyProduct.title,
        contentName: notifyProduct.title,
        contentCategory: 'restock_alert',
        customEventName: 'RestockAlertLead',
        metadata: { productId: notifyProduct.id, slug: notifyProduct.slug },
      })
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: notifyPhone || notifyEmail.split('@')[0] || 'Restock Seeker',
          email: notifyEmail,
          phone: notifyPhone,
          tool: 'restock_alert',
          result: notifyProduct.title,
          source: 'shop_sold_out_notify',
          draftId: notifyDraftId,
          metadata: { productId: notifyProduct.id, slug: notifyProduct.slug },
          eventId: meta.eventId,
          customEventId: meta.customEventId,
          fbp: meta.fbp,
          fbc: meta.fbc,
          eventSourceUrl: meta.eventSourceUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed')
      clearNotifyDraft()
      showSuccess(`You're on the restock list for ${notifyProduct.title}!`)
      setNotifyProduct(null)
      setNotifyEmail('')
      setNotifyPhone('')
    } catch {
      showError('Could not save restock alert. Please try again.')
    } finally {
      setNotifySubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-stone-50/50 pt-32 pb-24">
      {/* Sold-Out Restock "Notify Me" Modal (StreetplayR pattern) */}
      {notifyProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-5">
            <button
              onClick={() => setNotifyProduct(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-100 text-slate-600 flex items-center justify-center hover:bg-stone-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="space-y-1.5">
              <Badge className="bg-amber-100 text-amber-900 border-amber-300 text-[10px] font-black uppercase tracking-widest">
                Jaipur Altar Restock Alert
              </Badge>
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Notify Me When Available
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>{notifyProduct.title}</strong> is currently consecrated & sold out. Drop your details for priority WhatsApp & email access when the next Jaipur batch arrives.
              </p>
            </div>
            <form onSubmit={handleNotifySubmit} className="space-y-3">
              <Input
                type="email"
                required
                value={notifyEmail}
                onChange={e => setNotifyEmail(e.target.value)}
                placeholder="Email address *"
                className="h-11 rounded-xl"
              />
              <Input
                type="tel"
                value={notifyPhone}
                onChange={e => setNotifyPhone(e.target.value)}
                placeholder="WhatsApp number (optional, for instant drop alert)"
                className="h-11 rounded-xl"
              />
              <Button
                type="submit"
                disabled={notifySubmitting}
                className="w-full h-11 rounded-xl bg-slate-900 hover:bg-black text-amber-400 font-bold text-xs uppercase tracking-wider"
              >
                {notifySubmitting ? 'Saving...' : 'Notify Me on Restock'}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* 3D Quick View Modal */}
      {active3DProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-amber-500/30">
            <button
              onClick={() => setActive3DProduct(null)}
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-slate-800/80 text-white flex items-center justify-center hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <CrystalCanvas3D
              modelType={active3DProduct.model3dType || 'pyrite'}
              title={active3DProduct.title}
              frequencyHz={active3DProduct.frequencyHz}
              chakra={active3DProduct.chakraAffinity}
              className="border-none"
            />

            <div className="p-6 bg-slate-900 text-white flex items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-amber-300">{active3DProduct.title}</h3>
                <p className="text-xs text-slate-400">
                  {active3DProduct.mineralType} &bull; {active3DProduct.frequencyHz} Hz &bull; {active3DProduct.chakraAffinity}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={() => {
                    handleAddToCart(active3DProduct)
                    setActive3DProduct(null)
                  }}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl"
                >
                  <ShoppingBag className="w-4 h-4 mr-2" /> Add to Cart (₹{active3DProduct.priceInr.toLocaleString('en-IN')})
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-slate-700 text-slate-200 hover:text-white rounded-xl"
                >
                  <Link href={`/shop/${active3DProduct.slug}`}>Details &rarr;</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 space-y-12">
        {/* Editorial Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 text-amber-400 text-xs font-black uppercase tracking-[0.25em]">
              <Sparkles className="w-3.5 h-3.5" /> Crystal Sanctuary & Sacred Commerce
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
              Consecrated Healing Crystals & <br />
              <span className="text-amber-600 italic">Vibrational Sacred Tools</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Every mineral in the Aumveda Sanctuary is ethically sourced from generational Jaipur gemstone artisans, lab-certified, and individually energized by Archana Jain on her consecrated altar with sacred Vedic mantras.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search crystals, minerals, chakras..."
                className="pl-10 h-12 rounded-2xl border-slate-200 bg-white"
              />
            </div>
            {totalItems > 0 && (
              <Button
                onClick={openCart}
                className="h-12 px-6 rounded-2xl bg-slate-900 hover:bg-black text-amber-400 font-bold shrink-0 shadow-md"
              >
                <ShoppingBag className="w-4 h-4 mr-2" /> Cart ({totalItems})
              </Button>
            )}
          </div>
        </div>

        {/* Personalized Chakra Matched Banner */}
        {userChakra && (
          <div className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-emerald-500/10 rounded-3xl p-6 border border-amber-300/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Personalized Energetic Prescriptions
              </span>
              <p className="font-serif text-lg font-bold text-slate-900">
                Your diagnostic profile indicates resonance with the <span className="text-amber-700 capitalize">{userChakra} Chakra</span>
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedChakra(userChakra.charAt(0).toUpperCase() + userChakra.slice(1))}
              className="rounded-xl border-amber-400 bg-white text-amber-900 font-bold hover:bg-amber-50 shrink-0 text-xs"
            >
              Filter For My Energy Profile &rarr;
            </Button>
          </div>
        )}

        {/* Crystal + Somatic Healing Session Cross-Sell Bundles */}
        <div className="space-y-6 pt-2">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 text-[10px] font-black uppercase tracking-[0.2em] border border-amber-500/30">
                <HeartHandshake className="w-3.5 h-3.5 text-amber-600" /> Sacred Synergy Bundles
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Crystal + Somatic Healing Session Bundles
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                Consecrated gemstone tools hand-curated with generational Jaipur artisans, paired directly with 1:1 clinical somatic de-escalation and Vedic consultations in Delhi.
              </p>
            </div>
            <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200 self-start md:self-auto">
              Up to 22% Synergy Savings
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CROSS_SELL_BUNDLES.map(b => (
              <div
                key={b.id}
                className="bg-white rounded-3xl border border-amber-200/80 p-6 shadow-xs hover:shadow-xl hover:border-amber-400 transition-all duration-300 flex flex-col justify-between relative group"
              >
                <div className="space-y-4">
                  {/* Top Badge & Chakra */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-100/90 px-2.5 py-1 rounded-full border border-amber-300">
                      {b.tag}
                    </span>
                    <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-[10px] font-bold">
                      {b.discountPercent}% OFF BUNDLE
                    </Badge>
                  </div>

                  {/* Image */}
                  <div className="relative aspect-16/9 rounded-2xl overflow-hidden bg-slate-950">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                      {b.chakra}
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h3 className="font-serif text-lg font-bold text-slate-900 leading-snug group-hover:text-amber-700 transition-colors">
                      {b.title}
                    </h3>
                    <p className="text-[11px] font-medium text-amber-800 tracking-wide mt-0.5">
                      {b.subtitle}
                    </p>
                  </div>

                  {/* Inclusions List */}
                  <div className="space-y-2 py-2 border-y border-slate-100 text-xs text-slate-600">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{b.crystalDescription}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{b.sessionDescription}</span>
                    </div>
                  </div>
                </div>

                {/* Pricing & Checkout Actions */}
                <div className="pt-4 space-y-3 mt-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-black text-slate-900">
                        ₹{b.priceInr.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-400 line-through ml-2">
                        ₹{b.compareAtPriceInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Saves ₹{(b.compareAtPriceInr - b.priceInr).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={() => handleAddBundle(b)}
                      variant="outline"
                      className="w-full text-xs font-bold border-slate-300 hover:border-slate-900 rounded-xl h-11"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 mr-1.5" /> Add to Cart
                    </Button>
                    <Button
                      onClick={() => handleDirectCheckout(b)}
                      className="w-full text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl h-11 shadow-xs flex items-center justify-center gap-1"
                    >
                      <Zap className="w-3.5 h-3.5" /> Checkout &rarr;
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chakra & Intention Filter Pills + Sort */}
        <div className="space-y-4 bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-500">Filter by Resonant Chakra:</p>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500">Sort:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
                className="h-9 rounded-xl border border-slate-200 bg-stone-50 px-3 text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
              >
                <option value="featured">Featured Drops</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Highest Savings</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CHAKRA_FILTERS.map(c => (
              <button
                key={c}
                onClick={() => setSelectedChakra(c)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedChakra === c
                    ? 'bg-slate-900 text-amber-400 shadow-md ring-2 ring-slate-900/20'
                    : 'bg-stone-50 border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {c === 'All' ? '✨ All Sacred Minerals' : `${c} Chakra`}
              </button>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pt-1 border-t border-stone-100 scrollbar-none">
            {INTENTION_FILTERS.map(intent => (
              <button
                key={intent}
                onClick={() => setSelectedIntention(intent)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                  selectedIntention === intent
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white border border-stone-200 text-slate-600 hover:border-amber-400 hover:text-amber-800'
                }`}
              >
                {intent}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="py-24 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-4 bg-white rounded-3xl p-8 border border-slate-200">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-slate-900">No crystals found matching criteria</h3>
            <p className="text-xs text-slate-500">Try adjusting your chakra filter or search keywords.</p>
            <Button
              onClick={() => {
                setSelectedChakra('All')
                setSelectedIntention('All Intentions')
                setSearch('')
              }}
              variant="outline"
              className="rounded-xl font-bold text-xs"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(product => (
              <div
                key={product.id}
                className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs hover:shadow-xl hover:border-amber-200 transition-all duration-300 flex flex-col group"
              >
                {/* Image & Quick 3D trigger */}
                <div className="relative aspect-4/3 bg-slate-950 overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-900">
                      <Sparkles className="w-12 h-12 text-amber-500/40" />
                    </div>
                  )}

                  {/* 3D Quick View Action Button */}
                  <button
                    onClick={() => setActive3DProduct(product)}
                    className="absolute bottom-3 right-3 bg-slate-900/85 hover:bg-black text-amber-300 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-amber-500/30 shadow-lg transition-all hover:scale-105"
                  >
                    <Eye className="w-3.5 h-3.5" /> 3D Preview
                  </button>

                  {/* Frequency, Chakra & Stock Urgency Tag */}
                  <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      {product.frequencyHz && (
                        <Badge className="bg-slate-900/80 text-amber-300 border-amber-500/30 text-[10px] font-bold backdrop-blur-md">
                          {product.frequencyHz} Hz
                        </Badge>
                      )}
                      {product.chakraAffinity && (
                        <Badge className="bg-white/90 text-slate-900 border-none text-[10px] font-bold backdrop-blur-md">
                          {product.chakraAffinity}
                        </Badge>
                      )}
                    </div>
                    {product.inventoryCount === 0 ? (
                      <Badge className="bg-rose-600 text-white border-none text-[10px] font-black uppercase">
                        Sold Out
                      </Badge>
                    ) : product.inventoryCount <= 5 ? (
                      <Badge className="bg-amber-500 text-slate-950 border-none text-[10px] font-black">
                        Only {product.inventoryCount} Left
                      </Badge>
                    ) : null}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {product.mineralType || product.category}
                      </span>
                      {product.planetaryRuler && (
                        <span className="text-[10px] font-bold text-amber-700">
                          {product.planetaryRuler}
                        </span>
                      )}
                    </div>

                    <Link href={`/shop/${product.slug}`} className="block">
                      <h3 className="font-serif text-lg font-bold text-slate-900 hover:text-amber-700 transition-colors line-clamp-1">
                        {product.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {product.shortDescription || product.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-xl font-black text-slate-900">
                          ₹{product.priceInr.toLocaleString('en-IN')}
                        </span>
                        {product.compareAtPriceInr && (
                          <span className="text-xs text-slate-400 line-through ml-2">
                            ₹{product.compareAtPriceInr.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      {product.discountPercent && (
                        <Badge className="bg-rose-50 text-rose-600 border-rose-200 text-[10px] font-bold">
                          {product.discountPercent}% OFF
                        </Badge>
                      )}
                    </div>

                    {product.inventoryCount === 0 ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          onClick={() => setNotifyProduct(product)}
                          className="w-full bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs h-10 shadow-sm"
                        >
                          Notify Me
                        </Button>
                        <Button
                          asChild
                          variant="outline"
                          className="w-full rounded-xl border-slate-200 hover:border-slate-300 font-bold text-xs h-10"
                        >
                          <Link href={`/shop/${product.slug}`}>
                            Ritual & Specs
                          </Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          onClick={() => handleAddToCart(product)}
                          variant="outline"
                          className="w-full rounded-xl border-slate-300 hover:border-slate-900 font-bold text-xs h-10"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> Add to Cart
                        </Button>
                        <Button
                          onClick={() => handleBuyNow(product)}
                          className="w-full bg-slate-900 hover:bg-black text-amber-400 rounded-xl font-bold text-xs h-10 shadow-sm"
                        >
                          <Zap className="w-3.5 h-3.5 mr-1" /> Buy Now
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 1:1 Clinical Consultations Cross-Sell Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-stone-900 to-slate-950 p-8 md:p-12 text-white border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-xl">
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs font-bold uppercase tracking-widest">
              <HeartHandshake className="w-3.5 h-3.5 mr-1" /> Synergy Healing
            </Badge>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-white leading-snug">
              Pair Your Crystal With a 1:1 Clinical Session with Archana or Sejal
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Accelerate your healing matrix. During your 60-minute session, receive an astrological birth chart reading and custom somatic consecration protocol for your gemstones.
            </p>
          </div>

          <Button
            asChild
            className="h-14 px-8 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shrink-0 shadow-lg"
          >
            <Link href="/services">
              Explore 1:1 Consultations &rarr;
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
