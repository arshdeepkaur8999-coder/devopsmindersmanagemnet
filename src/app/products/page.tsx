"use client";

import React, { useState } from "react";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Package,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  Button,
  Card,
  ConfirmModal,
  SlideDrawer,
  StatusBadge,
  ToastBanner,
} from "@/components/ui/Primitives";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Platform, ProductRecord } from "@/lib/api-types";

const ALL_PLATFORMS: Platform[] = ["linkedin", "instagram", "facebook", "website"];

export default function ProductsPage() {
  const {
    activeWorkspace,
    products,
    intentSummary,
    productsBackendReady,
    canEdit,
    createProduct,
    updateProduct,
    deleteProduct,
    generateCampaignFromProduct,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null);
  const [pixelOpen, setPixelOpen] = useState(false);
  const [copiedPixel, setCopiedPixel] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductRecord | null>(null);
  const [campaignTarget, setCampaignTarget] = useState<ProductRecord | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([
    "instagram",
    "facebook",
    "linkedin",
  ]);

  const [sku, setSku] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [productUrl, setProductUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [inStock, setInStock] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingCampaign, setIsGeneratingCampaign] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const pixelKey = `pk_live_${(activeWorkspace.slug || activeWorkspace.id || "workspace").replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const pixelSnippet = `<script src="https://devopsmindersmanagemnet.vercel.app/pixel.js" data-workspace="${activeWorkspace.id || "WORKSPACE_ID"}" data-key="${pixelKey}" async></script>`;

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const openCreateDrawer = () => {
    setEditingProduct(null);
    setSku("");
    setTitle("");
    setCategory("");
    setPrice("");
    setCurrency("INR");
    setProductUrl("");
    setImageUrl("");
    setDescription("");
    setInStock(true);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (item: ProductRecord) => {
    setEditingProduct(item);
    setSku(item.sku);
    setTitle(item.title);
    setCategory(item.category);
    setPrice(String(item.price));
    setCurrency(item.currency || "INR");
    setProductUrl(item.product_url);
    setImageUrl(item.image_url ?? "");
    setDescription(item.description ?? "");
    setInStock(item.in_stock);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !canEdit) return;
    setDrawerError(null);
    setErrorToast(null);
    const parsedPrice = Number(price);
    if (!price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setDrawerError("Please enter a valid non-negative price.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          sku: sku.trim(),
          title: title.trim(),
          category: category.trim(),
          price: price.trim(),
          currency,
          product_url: productUrl.trim(),
          image_url: imageUrl.trim() || null,
          description: description.trim() || null,
          in_stock: inStock,
        });
        setToast(`Updated product "${title.trim()}".`);
      } else {
        await createProduct({
          sku: sku.trim(),
          title: title.trim(),
          category: category.trim(),
          price: price.trim(),
          currency,
          product_url: productUrl.trim(),
          image_url: imageUrl.trim() || undefined,
          description: description.trim() || undefined,
          in_stock: inStock,
        });
        setToast(`Added "${title.trim()}" to workspace catalog.`);
      }
      setDrawerOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save product.";
      setDrawerError(msg);
      setErrorToast(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setErrorToast(null);
    setIsDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setToast(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorToast(
        err instanceof Error ? err.message : "Unable to delete product."
      );
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleGenerateCampaign = async () => {
    if (!campaignTarget || selectedPlatforms.length === 0 || isGeneratingCampaign) return;
    setErrorToast(null);
    setIsGeneratingCampaign(true);
    try {
      const created = await generateCampaignFromProduct(
        campaignTarget.id,
        selectedPlatforms
      );
      setCampaignTarget(null);
      setToast(
        `Generated ${created.length} campaign draft(s) for "${campaignTarget.title}" in Content Studio.`
      );
    } catch (err) {
      setErrorToast(
        err instanceof Error
          ? err.message
          : "Unable to generate product campaign."
      );
      setCampaignTarget(null);
    } finally {
      setIsGeneratingCampaign(false);
    }
  };

  const copyPixelSnippet = async () => {
    try {
      await navigator.clipboard.writeText(pixelSnippet);
      setCopiedPixel(true);
      setToast("Copied workspace tracking pixel snippet.");
      window.setTimeout(() => setCopiedPixel(false), 2000);
    } catch {
      setErrorToast("Unable to copy to clipboard.");
    }
  };

  return (
    <div className="space-y-6">
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
      <ToastBanner
        message={errorToast}
        tone="error"
        onDismiss={() => setErrorToast(null)}
      />

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-forest">
            Product Catalog & Intent ({filteredProducts.length})
          </h2>
          <p className="text-xs text-slate-copy mt-0.5">
            Tenant-isolated products for {activeWorkspace.name}. Connect your website pixel to capture buyer intent.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            aria-label="Search products"
            type="search"
            placeholder="Search SKU, title, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="min-h-[40px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest w-48 sm:w-56"
          />
          <Button variant="secondary" onClick={() => setPixelOpen(true)}>
            <Code2 className="w-4 h-4" />
            Pixel Setup
          </Button>
          {canEdit && (
            <Button onClick={openCreateDrawer}>
              <Plus className="w-4 h-4" />
              Add Product
            </Button>
          )}
        </div>
      </div>

      {/* Honest Backend Sync Notice */}
      {!productsBackendReady && (
        <Card className="p-4 border-[#F5D99B] bg-[#FEF6E6]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#8A5300]">
              Backend Product & Intent Endpoints Pending
            </p>
            <p className="text-xs text-[#8A5300]/90">
              Once <code className="font-mono">/api/v1/products</code> and{" "}
              <code className="font-mono">/api/v1/events/summary</code> are deployed on Render, your workspace catalog and live intent signals will sync automatically.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setPixelOpen(true)}
            className="shrink-0"
          >
            View Pixel Key
          </Button>
        </Card>
      )}

      {/* High-Intent Products Summary (from /events/summary) */}
      {intentSummary.length > 0 && (
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-forest">
            High-Intent Products (Live Pixel Signals)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {intentSummary.map((item) => (
              <div
                key={item.product_id}
                className="p-3.5 rounded-[12px] border border-border-subtle bg-offwhite/60 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-forest truncate">
                    {item.title}
                  </span>
                  {item.top_platform && (
                    <StatusBadge label={String(item.top_platform)} tone="success" />
                  )}
                </div>
                <p className="text-xs text-slate-copy">
                  {item.views} views · {item.clicks} clicks
                  {item.carts != null ? ` · ${item.carts} carts` : ""}
                  {item.intent_score != null ? ` · Score ${item.intent_score}` : ""}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Product Catalog List */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((item) => (
            <Card key={item.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                      {item.category} · SKU {item.sku}
                    </p>
                    <h3 className="text-base font-bold text-forest mt-0.5 break-words">
                      {item.title}
                    </h3>
                  </div>
                  <StatusBadge
                    label={item.in_stock ? "in stock" : "out of stock"}
                    tone={item.in_stock ? "success" : "warning"}
                  />
                </div>

                <p className="text-lg font-bold text-forest">
                  {item.currency}{" "}
                  {Number.isFinite(Number(item.price))
                    ? Number(item.price).toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })
                    : String(item.price)}
                </p>

                {item.description && (
                  <p className="text-xs text-slate-copy line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                )}

                <a
                  href={item.product_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline break-all"
                >
                  <span>Product link</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>

              {canEdit && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border-subtle">
                  <Button
                    size="sm"
                    onClick={() => setCampaignTarget(item)}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate Ad
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openEditDrawer(item)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-[12px] bg-soft-green text-forest flex items-center justify-center mx-auto">
            <Package className="w-5 h-5" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-sm font-semibold text-forest">
              No products in this workspace yet
            </h3>
            <p className="text-xs text-slate-copy leading-relaxed">
              Add products to your SaaS workspace catalog so AI agents can match buyer intent and generate targeted Instagram, Facebook, LinkedIn, and Website campaigns.
            </p>
          </div>
          {canEdit && (
            <div className="pt-1">
              <Button size="sm" onClick={openCreateDrawer}>
                <Plus className="w-4 h-4" />
                Add first product
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Workspace Pixel Setup Drawer */}
      <SlideDrawer
        open={pixelOpen}
        title="Workspace Tracking Pixel"
        subtitle={`Multi-tenant intent tracking for ${activeWorkspace.name}`}
        onClose={() => setPixelOpen(false)}
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/70 space-y-1">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
              Workspace Pixel Key
            </p>
            <p className="text-sm font-mono font-semibold text-forest break-all">
              {pixelKey}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-forest">
              Embed on your store or landing page (&lt;head&gt;):
            </p>
            <pre className="p-3 rounded-[10px] border border-border-subtle bg-[#112A22] text-[#D4F358] text-[11.5px] font-mono whitespace-pre-wrap break-all">
              {pixelSnippet}
            </pre>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={copyPixelSnippet}
            >
              {copiedPixel ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedPixel ? "Copied" : "Copy snippet"}
            </Button>
          </div>

          <div className="p-3.5 rounded-[10px] border border-border-subtle bg-offwhite/60 text-xs text-slate-copy space-y-1.5 leading-relaxed">
            <p className="font-semibold text-forest">How this works in SaaS:</p>
            <p>
              1. Every client workspace gets its own isolated Pixel Key.
            </p>
            <p>
              2. Authenticated event tracking is active at{" "}
              <code className="font-mono">POST /api/v1/events/track</code>. Public anonymous website tracking activates once the per-workspace ingest key is enabled on the backend.
            </p>
            <p>
              3. GrowthOS AI matches visitor interest to your catalog and prepares retargeting posts for Instagram, Facebook, and LinkedIn.
            </p>
          </div>
        </div>
      </SlideDrawer>

      {/* Add / Edit Product Drawer */}
      <SlideDrawer
        open={drawerOpen}
        title={editingProduct ? "Edit product" : "Add product"}
        subtitle={`Catalog item for ${activeWorkspace.name}`}
        onClose={() => {
          setDrawerOpen(false);
          setDrawerError(null);
        }}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          {drawerError && (
            <div className="p-3 rounded-[10px] bg-[#FDECEC] border border-[#F4C2C2] text-xs font-medium text-[#9E2A2B]">
              {drawerError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="pr-sku" className="block text-xs font-medium text-forest mb-1">
                SKU
              </label>
              <input
                id="pr-sku"
                type="text"
                required
                placeholder="e.g. SHOE-RUN-01"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>
            <div>
              <label htmlFor="pr-cat" className="block text-xs font-medium text-forest mb-1">
                Category
              </label>
              <input
                id="pr-cat"
                type="text"
                required
                placeholder="e.g. Running Shoes"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-title" className="block text-xs font-medium text-forest mb-1">
              Product title
            </label>
            <input
              id="pr-title"
              type="text"
              required
              placeholder="e.g. AirStride Pro Running Shoes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pr-price" className="block text-xs font-medium text-forest mb-1">
                Price
              </label>
              <input
                id="pr-price"
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="2999"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
              />
            </div>
            <div>
              <label htmlFor="pr-curr" className="block text-xs font-medium text-forest mb-1">
                Currency
              </label>
              <select
                id="pr-curr"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest bg-surface"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pr-url" className="block text-xs font-medium text-forest mb-1">
              Product URL
            </label>
            <input
              id="pr-url"
              type="url"
              required
              placeholder="https://yourstore.com/products/airstride"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>

          <div>
            <label htmlFor="pr-img" className="block text-xs font-medium text-forest mb-1">
              Image URL (optional)
            </label>
            <input
              id="pr-img"
              type="url"
              placeholder="https://yourstore.com/images/shoe.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>

          <div>
            <label htmlFor="pr-desc" className="block text-xs font-medium text-forest mb-1">
              Description (optional)
            </label>
            <textarea
              id="pr-desc"
              rows={3}
              placeholder="Key benefits, target audience, or offer details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-[10px] border border-border-subtle text-sm text-forest"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-forest cursor-pointer">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="rounded border-border-subtle"
            />
            <span>Product is currently in stock</span>
          </label>

          <Button
            type="submit"
            className="w-full"
            loading={isSaving}
            loadingText="Saving..."
          >
            {editingProduct ? "Update product" : "Save product"}
          </Button>
        </form>
      </SlideDrawer>

      {/* Generate Multi-Platform Campaign Drawer */}
      <SlideDrawer
        open={campaignTarget !== null}
        title="Generate Social Ad Campaign"
        subtitle={campaignTarget ? `Create targeted drafts for "${campaignTarget.title}"` : ""}
        onClose={() => setCampaignTarget(null)}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-copy leading-relaxed">
            Select platforms to generate AI ad/post drafts tailored to this product and your workspace Brand Profile:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {ALL_PLATFORMS.map((plat) => {
              const checked = selectedPlatforms.includes(plat);
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() =>
                    setSelectedPlatforms((prev) =>
                      prev.includes(plat)
                        ? prev.filter((p) => p !== plat)
                        : [...prev, plat]
                    )
                  }
                  className={`px-3 py-2.5 rounded-[10px] border text-xs font-semibold capitalize text-left transition-colors cursor-pointer ${
                    checked
                      ? "bg-soft-green border-light-green text-forest"
                      : "bg-surface border-border-subtle text-slate-copy"
                  }`}
                >
                  {plat}
                </button>
              );
            })}
          </div>
          <Button
            className="w-full"
            disabled={selectedPlatforms.length === 0}
            loading={isGeneratingCampaign}
            loadingText="Generating..."
            onClick={handleGenerateCampaign}
          >
            <Sparkles className="w-4 h-4" />
            Generate campaign drafts
          </Button>
        </div>
      </SlideDrawer>

      <ConfirmModal
        open={deleteTarget !== null}
        loading={isDeleting}
        title="Delete product?"
        description={`Remove "${deleteTarget?.title}" from ${activeWorkspace.name}'s catalog?`}
        confirmVariant="danger"
        confirmLabel="Delete product"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
