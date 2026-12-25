'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { trackMetaLead, trackMetaViewContent } from '@/lib/tracking/meta-pixel'
import { useLeadDraft } from '@/hooks/useLeadDraft'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ShoppingBag,
  ArrowLeft,
  Package,
  Loader2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
  Layers,
  HeartHandshake,
  CheckCircle2,
  Calendar,
  Minus,
  Plus,
  Zap,
  MapPin,
  Bell
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { showSuccess, showError } from '@/utils/toast'
import { useCart } from '@/lib/cart'
import { useCartDrawer } from '@/components/cart/CartDrawer'
import type { ProductView } from '@/lib/product-types'
import { getBundleInfo } from '@/lib/product-types'
import CrystalCanvas3D from '@/components/crystals/CrystalCanvas3D'
import ActivationRitualGuide from '@/components/crystals/ActivationRitualGuide'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<ProductView | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeViewTab, setActiveViewTab] = useState<'3d' | 'photo'>('3d')
  const [userChakra, setUserChakra] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<{
    sunSign?: string | null
    moonSign?: string | null
    risingSign?: string | null
    dominantChakra?: string | null
  }>({})
  const [includeBundleSession, setIncludeBundleSession] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [edition, setEdition] = useState<'standard' | 'sankalpa' | 'gift'>('standard')
  const [pincode, setPincode] = useState('')
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null)
  const [notifyEmail, setNotifyEmail] = useState('')
  const [notifyDone, setNotifyDone] = useState(false)
  const [notifyLoading, setNotifyLoading] = useState(false)

  const { draftId: notifyDraftId, clearDraft: clearNotifyDraft } = useLeadDraft({
    enabled: Boolean(product) && !notifyDone,
    tool: 'restock_alert',
    source: 'pdp_sold_out_notify',
    data: {
      email: notifyEmail,
      result: product?.title ?? '',
      metadata: product ? { productId: product.id, slug: product.slug } : undefined,
    },
  })

  const { addItem, totalItems } = useCart()
  const { openCart } = useCartDrawer()
  const viewedSlugRef = useRef<string | null>(null)

  useEffect(() => {
    const slug = params?.slug
    if (!slug) return
    fetch(`/api/products/${slug}`)
      .then(async res => {
        if (!res.ok) throw new Error('Not found')
        const data = await res.json()
        setProduct(data.product)
        if (data.product && viewedSlugRef.current !== data.product.slug) {
          viewedSlugRef.current = data.product.slug
          trackMetaViewContent({
            contentId: String(data.product.id || data.product.slug),
            contentName: data.product.title,
            contentType: 'product',
            value: (data.product.priceCents || 0) / 100,
            currency: 'INR',
            category: data.product.productType || 'physical',
          })
        }
      })
      .catch(() => router.push('/shop'))
      .finally(() => setLoading(false))
  }, [params?.slug, router])

  useEffect(() => {
    fetch('/api/user/chakra')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        setUserChakra(data?.chakra ?? null)
        setUserProfile({
          dominantChakra: data?.chakra ?? null,
          sunSign: data?.sunSign ?? null,
          risingSign: data?.risingSign ?? null,
        })
      })
      .catch(() => {})
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-32 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
      </div>
    )
  }

  if (!product) return null

  const bundle = getBundleInfo(product.metadata)
  const matchesChakra =
    !!userChakra &&
    ((product.chakraAffinity && product.chakraAffinity.toLowerCase().includes(userChakra.toLowerCase())) ||
     (product.chakraAssociation && product.chakraAssociation.toLowerCase().includes(userChakra.toLowerCase())))

  const addSelectedToCart = () => {
    if (product.inventoryCount === 0) {
      showError('This sacred piece is currently out of stock.')
      return false
    }

    const editionSuffix =
      edition === 'sankalpa'
        ? ' (Custom Sankalpa)'
        : edition === 'gift'
          ? ' (Sacred Gift Box)'
          : ''

    const priceCents = (includeBundleSession && bundle)
      ? product.priceCents + bundle.bundlePriceCents
      : product.priceCents

    const title = includeBundleSession && bundle
      ? `${product.title}${editionSuffix} + ${bundle.sessionLabel}`
      : `${product.title}${editionSuffix}`

    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id,
        slug: product.slug,
        title,
        priceCents,
        compareAtPriceCents: product.compareAtPriceCents,
        imageUrl: product.imageUrl,
        inventoryCount: product.inventoryCount,
        productType: includeBundleSession ? 'bundle' : product.productType,
        bundle: includeBundleSession ? bundle : null,
      })
    }
    return true
  }

  const handleAddToCart = () => {
    if (!addSelectedToCart()) return
    showSuccess(`${quantity}× ${product.title} added to cart!`)
    openCart()
  }

  const handleBuyNow = () => {
    if (!addSelectedToCart()) return
    router.push('/checkout')
  }

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = pincode.replace(/\D/g, '')
    if (clean.length !== 6) {
      setPincodeStatus('Please enter a valid 6-digit Indian PIN code.')
      return
    }
    const metroPrefixes = ['11', '40', '56', '60', '70', '50', '30']
    const isMetro = metroPrefixes.some(p => clean.startsWith(p))
    setPincodeStatus(
      isMetro
        ? `Express Jaipur Dispatch: Delivers to ${clean} in 2–3 business days • Pay on Delivery available`
        : `Standard Sanctuary Courier: Delivers to ${clean} in 4–6 business days • Pay on Delivery available`
    )
  }

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setNotifyLoading(true)
    try {
      const meta = trackMetaLead({
        leadSource: 'pdp_sold_out_notify',
        tool: 'restock_alert',
        result: product.title,
        contentName: product.title,
        contentCategory: 'restock_alert',
        customEventName: 'RestockAlertLead',
        metadata: { productId: product.id, slug: product.slug },
      })
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: notifyEmail.split('@')[0] || 'Restock Seeker',
          email: notifyEmail,
          tool: 'restock_alert',
          result: product.title,
          source: 'pdp_sold_out_notify',
          draftId: notifyDraftId,
          metadata: { productId: product.id, slug: product.slug },
          eventId: meta.eventId,
          customEventId: meta.customEventId,
          fbp: meta.fbp,
          fbc: meta.fbc,
          eventSourceUrl: meta.eventSourceUrl,
        }),
      })
      if (!res.ok) throw new Error('Failed')
      clearNotifyDraft()
      setNotifyDone(true)
      showSuccess('Restock alert saved!')
    } catch {
      showError('Could not save restock alert.')
    } finally {
      setNotifyLoading(false)
    }
  }

  const allImages = product.images.length > 0 ? product.images : []

  return (
    <div className="min-h-screen bg-stone-50/40 pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild className="text-slate-600 hover:text-slate-900 rounded-xl">
            <Link href="/shop"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Crystal Sanctuary</Link>
          </Button>

          {totalItems > 0 && (
            <Button
              onClick={openCart}
              variant="outline"
              size="sm"
              className="rounded-xl border-slate-200 bg-white font-bold text-xs"
            >
              <ShoppingBag className="w-4 h-4 mr-2 text-amber-600" /> Cart ({totalItems})
            </Button>
          )}
        </div>

        {/* Product Showcase Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: 3D Interactive Canvas & Photography Tabs */}
          <div className="lg:col-span-7 space-y-4">
            {/* View Switcher Tabs */}
            <div className="flex items-center gap-2 bg-slate-200/60 p-1 rounded-2xl w-fit">
              <button
                onClick={() => setActiveViewTab('3d')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeViewTab === '3d'
                    ? 'bg-slate-900 text-amber-400 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Interactive 3D Crystal
              </button>

              <button
                onClick={() => setActiveViewTab('photo')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeViewTab === 'photo'
                    ? 'bg-slate-900 text-amber-400 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> High-Res Photography
              </button>
            </div>

            {/* Main Visual Frame */}
            {activeViewTab === '3d' ? (
              <CrystalCanvas3D
                modelType={product.model3dType || 'pyrite'}
                title={product.title}
                frequencyHz={product.frequencyHz}
                chakra={product.chakraAffinity}
              />
            ) : (
              <div className="aspect-square rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-lg">
                {allImages.length > 0 ? (
                  <img
                    src={allImages[0]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-50">
                    <Package className="w-20 h-20 text-slate-300" />
                  </div>
                )}
              </div>
            )}

            {/* Energetic Specifications Grid */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" /> Energetic & Metaphysical Blueprint
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Chakra Resonance</p>
                  <p className="font-bold text-slate-900 mt-0.5">{product.chakraAffinity || 'Universal / All'}</p>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Frequency</p>
                  <p className="font-bold text-amber-700 mt-0.5">{product.frequencyHz ? `${product.frequencyHz} Hz Solfeggio` : '528 Hz'}</p>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Planetary Ruler</p>
                  <p className="font-bold text-slate-900 mt-0.5">{product.planetaryRuler || 'Sun & Jupiter'}</p>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Elemental Balance</p>
                  <p className="font-bold text-slate-900 mt-0.5">{product.elementalAssociation || 'Earth & Fire'}</p>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Crystal System</p>
                  <p className="font-bold text-slate-900 mt-0.5">{product.crystalSystem || 'Isometric'}</p>
                </div>

                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-100">
                  <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Consecrated By</p>
                  <p className="font-bold text-slate-900 mt-0.5 text-[11px] truncate">{product.energizedBy || 'Archana Jain (Jaipur)'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Pricing, Overview & Bundle Action */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-amber-500/20 text-amber-900 border-amber-300 text-[10px] font-bold uppercase tracking-widest">
                  {product.category}
                </Badge>
                {product.mineralType && (
                  <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest">
                    {product.mineralType}
                  </Badge>
                )}
              </div>

              {matchesChakra && (
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Exact Match: Aligned with your {userChakra} diagnostic profile</span>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
                {product.title}
              </h1>

              {product.shortDescription && (
                <p className="text-base text-slate-600 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-4 p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-3xl font-black text-slate-900">
                ₹{product.priceInr.toLocaleString('en-IN')}
              </span>
              {product.compareAtPriceInr && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    ₹{product.compareAtPriceInr.toLocaleString('en-IN')}
                  </span>
                  <Badge className="bg-rose-500 text-white border-none text-xs font-black">
                    {product.discountPercent}% OFF
                  </Badge>
                </>
              )}
              <span className="ml-auto text-[11px] font-semibold text-emerald-700">
                Inclusive of GST
              </span>
            </div>

            {/* Narrative Description */}
            <div className="prose text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
              {product.description}
            </div>

            {/* 1:1 Session Pairing Cross-Sell */}
            {bundle && (
              <div
                onClick={() => setIncludeBundleSession(!includeBundleSession)}
                className={`p-5 rounded-3xl border-2 transition-all cursor-pointer space-y-3 ${
                  includeBundleSession
                    ? 'border-amber-500 bg-amber-50/80 shadow-md ring-2 ring-amber-500/20'
                    : 'border-slate-200 bg-white hover:border-amber-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeBundleSession}
                      onChange={() => {}} // controlled by wrapper click
                      className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 pointer-events-none"
                    />
                    <Badge className="bg-slate-900 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                      Pair with Clinical Consultation
                    </Badge>
                  </div>
                  <span className="text-xs font-black text-emerald-700">
                    + ₹{(bundle.bundlePriceCents / 100).toLocaleString('en-IN')}
                  </span>
                </div>

                <p className="text-xs text-slate-700">
                  Add a 60-minute <strong>{bundle.sessionLabel}</strong> with Archana / Sejal. Receive your complete natal birth chart synthesis and personal crystal energization reading.
                </p>
              </div>
            )}

            {/* Consecration Edition & Quantity Selector */}
            {product.inventoryCount > 0 && (
              <div className="space-y-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">
                      Consecration & Packaging
                    </span>
                    {product.inventoryCount <= 5 && (
                      <span className="text-[11px] font-bold text-amber-700">
                        Only {product.inventoryCount} left in Jaipur altar
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'standard', label: 'Altar Energized' },
                      { id: 'sankalpa', label: 'Custom Sankalpa' },
                      { id: 'gift', label: 'Sacred Gift Box' },
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEdition(opt.id as typeof edition)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          edition === opt.id
                            ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                            : 'bg-stone-50 text-slate-700 border-slate-200 hover:border-amber-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-700">Quantity</span>
                  <div className="flex items-center gap-3 bg-stone-50 px-3 py-1.5 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="text-slate-600 hover:text-slate-900"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-sm font-bold text-slate-900 w-5 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(q => Math.min(product.inventoryCount || 10, q + 1))}
                      className="text-slate-600 hover:text-slate-900"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Purchase CTA or Sold Out Notify Me */}
            <div className="space-y-3 pt-2">
              {product.inventoryCount === 0 ? (
                <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                    <Bell className="w-4 h-4 text-amber-700" /> Currently Sold Out — Priority Restock Alert
                  </div>
                  {notifyDone ? (
                    <p className="text-xs text-emerald-800 font-semibold">
                      You&apos;re on the priority list! We&apos;ll notify you when the next Jaipur batch is consecrated.
                    </p>
                  ) : (
                    <form onSubmit={handleNotifySubmit} className="flex gap-2">
                      <Input
                        type="email"
                        required
                        value={notifyEmail}
                        onChange={e => setNotifyEmail(e.target.value)}
                        placeholder="Enter email for restock alert"
                        className="h-11 rounded-xl bg-white"
                      />
                      <Button
                        type="submit"
                        disabled={notifyLoading}
                        className="h-11 px-5 rounded-xl bg-slate-900 hover:bg-black text-amber-400 font-bold text-xs shrink-0"
                      >
                        {notifyLoading ? 'Saving...' : 'Notify Me'}
                      </Button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button
                    onClick={handleAddToCart}
                    variant="outline"
                    className="w-full h-14 rounded-2xl border-slate-300 hover:border-slate-900 text-slate-900 font-black text-sm"
                  >
                    <ShoppingBag className="w-4 h-4 mr-2 text-amber-600" /> Add to Cart
                  </Button>
                  <Button
                    onClick={handleBuyNow}
                    className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-black text-amber-400 font-black text-sm shadow-xl"
                  >
                    <Zap className="w-4 h-4 mr-2" /> Buy Now &bull; ₹
                    {(((includeBundleSession && bundle
                      ? product.priceCents + bundle.bundlePriceCents
                      : product.priceCents) * quantity) / 100).toLocaleString('en-IN')}
                  </Button>
                </div>
              )}

              {/* Pincode Delivery Estimator (StreetplayR pattern) */}
              <form onSubmit={handleCheckPincode} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" /> Check Delivery & Serviceability
                </div>
                <div className="flex gap-2">
                  <Input
                    value={pincode}
                    onChange={e => setPincode(e.target.value)}
                    placeholder="Enter 6-digit PIN code (e.g. 400001)"
                    maxLength={6}
                    className="h-10 rounded-xl text-xs"
                  />
                  <Button type="submit" variant="outline" className="h-10 rounded-xl text-xs font-bold px-4 shrink-0">
                    Check
                  </Button>
                </div>
                {pincodeStatus && (
                  <p className="text-[11px] font-medium text-emerald-700">{pincodeStatus}</p>
                )}
              </form>

              <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-500 font-medium pt-2">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>100% Certified Natural</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Jaipur Altar Energized</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-slate-700" />
                  <span>Free Shipping &gt; ₹1,499</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step-by-Step Interactive Activation Guide Section */}
        <div className="pt-8 border-t border-slate-200">
          <ActivationRitualGuide product={product} userProfile={userProfile} />
        </div>
      </div>

      {/* Sticky Mobile Bottom Purchase Bar */}
      {product.inventoryCount > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total ({quantity}×)</p>
            <p className="text-lg font-black text-slate-900">
              ₹{(((includeBundleSession && bundle
                ? product.priceCents + bundle.bundlePriceCents
                : product.priceCents) * quantity) / 100).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleAddToCart}
              variant="outline"
              size="sm"
              className="h-11 rounded-xl border-slate-300 font-bold text-xs px-4"
            >
              Add to Cart
            </Button>
            <Button
              onClick={handleBuyNow}
              size="sm"
              className="h-11 rounded-xl bg-slate-900 text-amber-400 font-black text-xs px-5"
            >
              Buy Now
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
