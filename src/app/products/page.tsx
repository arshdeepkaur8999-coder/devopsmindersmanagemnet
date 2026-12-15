"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  ImagePlus,
  LayoutGrid,
  Link2,
  List,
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
import {
  API_BASE_URL,
  getStoredAccessToken,
  getStoredWorkspaceId,
  uploadMediaFile,
} from "@/lib/api-client";
import { useWorkspace } from "@/context/WorkspaceContext";
import type { Platform, ProductRecord } from "@/lib/api-types";

function resolveImageUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^(https?:|blob:|data:)/i.test(trimmed)) return trimmed;
  if (API_BASE_URL) {
    try {
      const origin = new URL(API_BASE_URL).origin;
      return trimmed.startsWith("/")
        ? `${origin}${trimmed}`
        : `${API_BASE_URL}/${trimmed.replace(/^\/+/, "")}`;
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

function getProductImage(item: ProductRecord): string | null {
  return (
    item.image_url ||
    item.thumbnail_url ||
    item.photo_url ||
    item.image ||
    null
  );
}

function ProductCardImage({
  src,
  alt,
  onAddPhoto,
}: {
  src?: string | null;
  alt: string;
  onAddPhoto?: () => void;
}) {
  const initialSrc = resolveImageUrl(src);
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(initialSrc);
  const [authTried, setAuthTried] = useState(false);
  const [failed, setFailed] = useState(false);
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  if (!initialSrc) {
    return (
      <div className="flex flex-col items-center gap-2 text-muted-copy">
        <Package className="w-8 h-8 opacity-60" />
        <span className="text-[11px] font-medium">No product photo saved</span>
        {onAddPhoto && (
          <button
            type="button"
            onClick={onAddPhoto}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-border-subtle bg-surface hover:border-forest text-[11px] font-semibold text-forest cursor-pointer transition-colors"
          >
            <ImagePlus className="w-3 h-3" />
            Add photo
          </button>
        )}
      </div>
    );
  }

  if (failed || !resolvedSrc) {
    return (
      <div className="flex flex-col items-center gap-1 text-[#8A5300] px-4 text-center">
        <Package className="w-7 h-7 opacity-70" />
        <span className="text-[11px] font-semibold">Image could not load</span>
        <span className="text-[10px] text-muted-copy truncate max-w-[230px]">
          Open Edit to update image URL or re-upload
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!authTried && API_BASE_URL) {
          try {
            const targetOrigin = new URL(initialSrc).origin;
            const apiOrigin = new URL(API_BASE_URL).origin;
            if (targetOrigin === apiOrigin) {
              setAuthTried(true);
              const token = getStoredAccessToken();
              const workspaceId = getStoredWorkspaceId();
              const headers: Record<string, string> = {};
              if (token) headers["Authorization"] = `Bearer ${token}`;
              if (workspaceId) headers["x-workspace-id"] = workspaceId;
              void fetch(initialSrc, { headers })
                .then((res) =>
                  res.ok ? res.blob() : Promise.reject(new Error("img"))
                )
                .then((blob) => {
                  const objUrl = URL.createObjectURL(blob);
                  if (blobUrlRef.current) {
                    URL.revokeObjectURL(blobUrlRef.current);
                  }
                  blobUrlRef.current = objUrl;
                  setResolvedSrc(objUrl);
                })
                .catch(() => setFailed(true));
              return;
            }
          } catch {
            // Fall through to failed state
          }
        }
        setFailed(true);
      }}
      className="w-full h-full object-cover"
    />
  );
}

const ALL_PLATFORMS: Platform[] = ["linkedin", "instagram", "facebook", "website"];

function parseProductDescription(raw?: string | null): {
  cleanDescription: string;
  mrp: number | null;
} {
  if (!raw) return { cleanDescription: "", mrp: null };
  const match = raw.match(/\[MRP:([0-9]+(?:\.[0-9]+)?)\]/);
  const mrp = match ? Number(match[1]) : null;
  const cleanDescription = raw
    .replace(/\[MRP:[0-9]+(?:\.[0-9]+)?\]/g, "")
    .trim();
  return {
    cleanDescription,
    mrp: mrp != null && Number.isFinite(mrp) && mrp > 0 ? mrp : null,
  };
}

function encodeProductDescription(
  cleanDesc: string,
  mrpStr: string,
  sellingPrice: number
): string {
  const trimmed = cleanDesc.trim();
  const parsedMrp = Number(mrpStr);
  if (
    mrpStr.trim() &&
    Number.isFinite(parsedMrp) &&
    parsedMrp > sellingPrice
  ) {
    return trimmed ? `${trimmed}\n[MRP:${mrpStr.trim()}]` : `[MRP:${mrpStr.trim()}]`;
  }
  return trimmed;
}

async function compressProductImage(file: File): Promise<{
  blob: Blob;
  previewUrl: string;
  originalSizeKb: number;
  compressedSizeKb: number;
  width: number;
  height: number;
}> {
  const MAX_DIM = 1200;
  const sourceUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(
          new Error(
            /\.heic|\.heif/i.test(file.name) || /heic|heif/i.test(file.type)
              ? "Mac HEIC photo cannot be decoded in browser. Please choose a PNG, JPG, or WebP file (or paste an Image URL)."
              : "Unable to read image file. Please choose a PNG, JPG, or WebP image."
          )
        );
      el.src = sourceUrl;
    });

    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;
    if (targetW > MAX_DIM || targetH > MAX_DIM) {
      if (targetW >= targetH) {
        targetH = Math.round((targetH * MAX_DIM) / targetW);
        targetW = MAX_DIM;
      } else {
        targetW = Math.round((targetW * MAX_DIM) / targetH);
        targetH = MAX_DIM;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not available.");
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const toBlobAsync = (mime: string, quality: number) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), mime, quality)
      );

    const blob =
      (await toBlobAsync("image/webp", 0.82)) ??
      (await toBlobAsync("image/jpeg", 0.82));
    if (!blob) throw new Error("Image compression failed.");

    return {
      blob,
      previewUrl: URL.createObjectURL(blob),
      originalSizeKb: Math.max(1, Math.round(file.size / 1024)),
      compressedSizeKb: Math.max(1, Math.round(blob.size / 1024)),
      width: targetW,
      height: targetH,
    };
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

export default function ProductsPage() {
  const {
    activeWorkspace,
    products,
    productSummary,
    intentSummary,
    productsBackendReady,
    canEdit,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    generateCampaignFromProduct,
  } = useWorkspace();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in_stock" | "out_of_stock">("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<
    "newest" | "price_asc" | "price_desc" | "discount_desc" | "name_asc"
  >("newest");
  const hasInteractedFilterRef = useRef(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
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
  const [comparePrice, setComparePrice] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [productUrl, setProductUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const [uploadStats, setUploadStats] = useState<string | null>(null);
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [description, setDescription] = useState("");
  const [inStock, setInStock] = useState(true);
  const [urlPreviewError, setUrlPreviewError] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingCampaign, setIsGeneratingCampaign] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const pixelKey = `pk_live_${(activeWorkspace.slug || activeWorkspace.id || "workspace").replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const pixelSnippet = `<script src="https://devopsmindersmanagemnet.vercel.app/pixel.js" data-workspace="${activeWorkspace.id || "WORKSPACE_ID"}" data-key="${pixelKey}" async></script>`;

  const categoryStats = React.useMemo(() => {
    if (Array.isArray(productSummary?.categories) && productSummary.categories.length > 0) {
      return productSummary.categories.map((c) => [
        c.category,
        { total: c.total, inStock: c.in_stock },
      ] as [string, { total: number; inStock: number }]);
    }
    const map = new Map<string, { total: number; inStock: number }>();
    for (const p of products) {
      const cat = (p.category || "Uncategorized").trim();
      const prev = map.get(cat) ?? { total: 0, inStock: 0 };
      map.set(cat, {
        total: prev.total + 1,
        inStock: prev.inStock + (p.in_stock ? 1 : 0),
      });
    }
    return Array.from(map.entries()).sort((a, b) => b[1].total - a[1].total);
  }, [products, productSummary]);

  const totalProductsCount = productSummary?.total_products ?? products.length;
  const inStockCount =
    productSummary?.in_stock ?? products.filter((p) => p.in_stock).length;
  const outOfStockCount =
    productSummary?.out_of_stock ?? totalProductsCount - inStockCount;

  const filteredProducts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPrice.trim() ? Number(minPrice) : null;
    const maxVal = maxPrice.trim() ? Number(maxPrice) : null;
    const list = products.filter((p) => {
      const okCat =
        categoryFilter === "all" ||
        (p.category || "Uncategorized").trim().toLowerCase() ===
          categoryFilter.toLowerCase();
      const okStock =
        stockFilter === "all" ||
        (stockFilter === "in_stock" ? p.in_stock : !p.in_stock);
      const priceNum = Number(p.price);
      const okMin =
        minVal == null || Number.isNaN(minVal) || priceNum >= minVal;
      const okMax =
        maxVal == null || Number.isNaN(maxVal) || priceNum <= maxVal;
      const okSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return okCat && okStock && okMin && okMax && okSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") {
        return Number(a.price) - Number(b.price);
      }
      if (sortBy === "price_desc") {
        return Number(b.price) - Number(a.price);
      }
      if (sortBy === "discount_desc") {
        const mrpA = parseProductDescription(a.description).mrp;
        const mrpB = parseProductDescription(b.description).mrp;
        const discA =
          mrpA && mrpA > Number(a.price)
            ? (mrpA - Number(a.price)) / mrpA
            : 0;
        const discB =
          mrpB && mrpB > Number(b.price)
            ? (mrpB - Number(b.price)) / mrpB
            : 0;
        return discB - discA;
      }
      if (sortBy === "name_asc") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });
  }, [products, searchQuery, categoryFilter, stockFilter, minPrice, maxPrice, sortBy]);

  useEffect(() => {
    if (!productsBackendReady) return;
    const isNonDefault =
      Boolean(searchQuery.trim()) ||
      categoryFilter !== "all" ||
      stockFilter !== "all" ||
      Boolean(minPrice.trim()) ||
      Boolean(maxPrice.trim()) ||
      sortBy !== "newest";
    if (!hasInteractedFilterRef.current && !isNonDefault) return;
    hasInteractedFilterRef.current = true;

    const timer = window.setTimeout(() => {
      void fetchProducts({
        q: searchQuery,
        category: categoryFilter,
        in_stock:
          stockFilter === "all"
            ? undefined
            : stockFilter === "in_stock",
        min_price: minPrice,
        max_price: maxPrice,
        sort: sortBy,
      }).catch(() => {});
    }, 300);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productsBackendReady, searchQuery, categoryFilter, stockFilter, minPrice, maxPrice, sortBy]);

  const openCreateDrawer = () => {
    setEditingProduct(null);
    setSku("");
    setTitle("");
    setCategory("");
    setPrice("");
    setComparePrice("");
    setCurrency("INR");
    setProductUrl("");
    setImageUrl("");
    setUrlPreviewError(false);
    setImageMode("url");
    setUploadPreviewUrl(null);
    setUploadStats(null);
    setDescription("");
    setInStock(true);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (
    item: ProductRecord,
    preferredMode: "url" | "upload" = "url"
  ) => {
    setEditingProduct(item);
    setSku(item.sku);
    setTitle(item.title);
    setCategory(item.category);
    const parsed = parseProductDescription(item.description);
    setPrice(String(item.price));
    setComparePrice(parsed.mrp ? String(parsed.mrp) : "");
    setCurrency(item.currency || "INR");
    setProductUrl(item.product_url);
    setImageUrl(getProductImage(item) ?? "");
    setUrlPreviewError(false);
    setImageMode(preferredMode);
    setUploadPreviewUrl(null);
    setUploadStats(null);
    setDescription(parsed.cleanDescription);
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
    const encodedDescription = encodeProductDescription(
      description,
      comparePrice,
      parsedPrice
    );
    const sentImageUrl = imageUrl.trim();
    try {
      let saved: ProductRecord;
      if (editingProduct) {
        saved = await updateProduct(editingProduct.id, {
          sku: sku.trim(),
          title: title.trim(),
          category: category.trim(),
          price: price.trim(),
          currency,
          product_url: productUrl.trim(),
          image_url: sentImageUrl || null,
          description: encodedDescription || null,
          in_stock: inStock,
        });
        setToast(`Updated product "${title.trim()}".`);
      } else {
        saved = await createProduct({
          sku: sku.trim(),
          title: title.trim(),
          category: category.trim(),
          price: price.trim(),
          currency,
          product_url: productUrl.trim(),
          image_url: sentImageUrl || undefined,
          description: encodedDescription || undefined,
          in_stock: inStock,
        });
        setToast(`Added "${title.trim()}" to workspace catalog.`);
      }
      if (sentImageUrl && !getProductImage(saved)) {
        setErrorToast(
          "Product saved, but the backend returned empty image_url. Check backend /products image_url persistence."
        );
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

      {/* Admin Inventory KPI Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
            Total Products
          </p>
          <p className="text-xl sm:text-2xl font-bold text-forest mt-1">{totalProductsCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
            In Stock
          </p>
          <p className="text-xl sm:text-2xl font-bold text-[#1B6B3A] mt-1">{inStockCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
            Out of Stock
          </p>
          <p className="text-xl sm:text-2xl font-bold text-[#9E2A2B] mt-1">{outOfStockCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
            Categories
          </p>
          <p className="text-xl sm:text-2xl font-bold text-forest mt-1">{categoryStats.length}</p>
        </Card>
      </div>

      {/* Category Filter Pills + Search / Stock / Price Sort Toolbar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
              categoryFilter === "all"
                ? "bg-soft-green border-light-green text-forest font-semibold"
                : "bg-surface border-border-subtle text-slate-copy hover:text-forest"
            }`}
          >
            All ({totalProductsCount})
          </button>
          {categoryStats.map(([cat, stat]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                categoryFilter.toLowerCase() === cat.toLowerCase()
                  ? "bg-soft-green border-light-green text-forest font-semibold"
                  : "bg-surface border-border-subtle text-slate-copy hover:text-forest"
              }`}
            >
              {cat} ({stat.inStock}/{stat.total} in stock)
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Search products"
              type="search"
              placeholder="Search SKU, title, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-sm text-forest w-48 sm:w-56"
            />
            <select
              aria-label="Filter by stock status"
              value={stockFilter}
              onChange={(e) =>
                setStockFilter(
                  e.target.value as "all" | "in_stock" | "out_of_stock"
                )
              }
              className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-xs font-medium text-forest"
            >
              <option value="all">All stock</option>
              <option value="in_stock">In stock only</option>
              <option value="out_of_stock">Out of stock only</option>
            </select>
            <input
              aria-label="Minimum price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Min price"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-xs text-forest w-24"
            />
            <input
              aria-label="Maximum price"
              type="number"
              min="0"
              step="0.01"
              placeholder="Max price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="min-h-[38px] px-2.5 rounded-[10px] border border-border-subtle bg-surface text-xs text-forest w-24"
            />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | "newest"
                    | "price_asc"
                    | "price_desc"
                    | "discount_desc"
                    | "name_asc"
                )
              }
              className="min-h-[38px] px-3 rounded-[10px] border border-border-subtle bg-surface text-xs font-medium text-forest"
            >
              <option value="newest">Sort: Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Discount: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>

          <div className="inline-flex rounded-[9px] border border-border-subtle bg-offwhite p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer transition-colors ${
                viewMode === "grid"
                  ? "bg-surface text-forest shadow-2xs"
                  : "text-slate-copy hover:text-forest"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Inventory table view"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer transition-colors ${
                viewMode === "table"
                  ? "bg-surface text-forest shadow-2xs"
                  : "text-slate-copy hover:text-forest"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>
          </div>
        </div>
      </Card>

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

      {/* Product Catalog List (Grid or Admin Inventory Table) */}
      {filteredProducts.length > 0 ? (
        viewMode === "table" ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b border-border-subtle bg-offwhite/70 text-xs font-semibold text-slate-copy">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price / Offer</th>
                    <th className="py-3 px-4">Stock</th>
                    {canEdit && <th className="py-3 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle text-sm">
                  {filteredProducts.map((item) => {
                    const { mrp } = parseProductDescription(item.description);
                    const sellingNum = Number(item.price);
                    const discountPct =
                      mrp && Number.isFinite(sellingNum) && mrp > sellingNum
                        ? Math.round(((mrp - sellingNum) / mrp) * 100)
                        : 0;
                    return (
                      <tr key={item.id} className="hover:bg-offwhite/40">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-forest">{item.title}</div>
                          <a
                            href={item.product_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-slate-copy hover:underline inline-flex items-center gap-1"
                          >
                            <span>Link</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-slate-copy">
                          {item.sku}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-forest">
                          {item.category}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-forest">
                              {item.currency}{" "}
                              {Number.isFinite(sellingNum)
                                ? sellingNum.toLocaleString(undefined, {
                                    maximumFractionDigits: 2,
                                  })
                                : String(item.price)}
                            </span>
                            {mrp && discountPct > 0 && (
                              <>
                                <span className="text-xs text-muted-copy line-through">
                                  {item.currency} {mrp.toLocaleString()}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-full bg-[#112A22] text-[#D4F358] text-[10px] font-bold">
                                  {discountPct}% OFF
                                </span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge
                            label={item.in_stock ? "in stock" : "out of stock"}
                            tone={item.in_stock ? "success" : "warning"}
                          />
                        </td>
                        {canEdit && (
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setCampaignTarget(item)}
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                Ad
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => openEditDrawer(item)}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeleteTarget(item)}
                              >
                                <Trash2 className="w-3.5 h-3.5 text-[#9E2A2B]" />
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((item) => {
            const { cleanDescription, mrp } = parseProductDescription(
              item.description
            );
            const sellingNum = Number(item.price);
            const discountPct =
              mrp && Number.isFinite(sellingNum) && mrp > sellingNum
                ? Math.round(((mrp - sellingNum) / mrp) * 100)
                : 0;

            return (
              <Card
                key={item.id}
                className="overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Product Image Preview */}
                  <div className="relative h-44 w-full bg-offwhite border-b border-border-subtle flex items-center justify-center overflow-hidden">
                    <ProductCardImage
                      key={getProductImage(item) ?? "empty"}
                      src={getProductImage(item)}
                      alt={item.title}
                      onAddPhoto={
                        canEdit
                          ? () => openEditDrawer(item, "upload")
                          : undefined
                      }
                    />

                    {discountPct > 0 && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#112A22] text-[#D4F358] text-[11px] font-bold tracking-wide shadow-sm">
                        {discountPct}% OFF
                      </span>
                    )}

                    <div className="absolute top-3 right-3">
                      <StatusBadge
                        label={item.in_stock ? "in stock" : "out of stock"}
                        tone={item.in_stock ? "success" : "warning"}
                      />
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-copy">
                        {item.category} · SKU {item.sku}
                      </p>
                      <h3 className="text-base font-bold text-forest mt-0.5 break-words">
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-lg font-bold text-forest">
                        {item.currency}{" "}
                        {Number.isFinite(sellingNum)
                          ? sellingNum.toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })
                          : String(item.price)}
                      </span>
                      {mrp && discountPct > 0 && (
                        <>
                          <span className="text-xs text-muted-copy line-through">
                            {item.currency}{" "}
                            {mrp.toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          <span className="text-[11px] font-semibold text-[#1B6B3A] bg-soft-green px-2 py-0.5 rounded-full">
                            Save {item.currency}{" "}
                            {(mrp - sellingNum).toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </>
                      )}
                    </div>

                    {cleanDescription && (
                      <p className="text-xs text-slate-copy line-clamp-2 leading-relaxed">
                        {cleanDescription}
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
                </div>

                {canEdit && (
                  <div className="px-5 pb-5 flex flex-wrap items-center gap-2 pt-3 border-t border-border-subtle">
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
            );
          })}
        </div>
        )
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="pr-price" className="block text-xs font-medium text-forest mb-1">
                Selling price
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
              <label htmlFor="pr-mrp" className="block text-xs font-medium text-forest mb-1">
                Original MRP (optional)
              </label>
              <input
                id="pr-mrp"
                type="number"
                step="0.01"
                min="0"
                placeholder="4999"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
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

          {Number(comparePrice) > Number(price) && Number(price) >= 0 && price.trim() && (
            <div className="px-3 py-2 rounded-[10px] bg-soft-green border border-light-green text-xs font-semibold text-forest flex items-center justify-between">
              <span>Live offer badge preview:</span>
              <span className="px-2 py-0.5 rounded-full bg-[#112A22] text-[#D4F358] text-[11px]">
                {Math.round(((Number(comparePrice) - Number(price)) / Number(comparePrice)) * 100)}% OFF
              </span>
            </div>
          )}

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

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-xs font-medium text-forest">
                Product photo (optional)
              </span>
              <div className="inline-flex rounded-[8px] border border-border-subtle bg-offwhite p-0.5">
                <button
                  type="button"
                  onClick={() => setImageMode("url")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[11px] font-medium cursor-pointer transition-colors ${
                    imageMode === "url"
                      ? "bg-surface text-forest shadow-2xs"
                      : "text-slate-copy hover:text-forest"
                  }`}
                >
                  <Link2 className="w-3 h-3" />
                  Image URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode("upload")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[11px] font-medium cursor-pointer transition-colors ${
                    imageMode === "upload"
                      ? "bg-surface text-forest shadow-2xs"
                      : "text-slate-copy hover:text-forest"
                  }`}
                >
                  <ImagePlus className="w-3 h-3" />
                  Upload Photo
                </button>
              </div>
            </div>

            {imageMode === "url" ? (
              <div className="space-y-2">
                <input
                  id="pr-img"
                  type="url"
                  placeholder="https://yourstore.com/images/shoe.jpg"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setUrlPreviewError(false);
                  }}
                  className="w-full min-h-[40px] px-3 rounded-[10px] border border-border-subtle text-sm text-forest"
                />
                {imageUrl.trim() && (
                  <div className="space-y-1">
                    <div className="h-28 w-full rounded-[10px] border border-border-subtle bg-offwhite overflow-hidden flex items-center justify-center">
                      {urlPreviewError ? (
                        <p className="text-[11px] text-[#8A5300] px-3 text-center">
                          Preview could not load. Make sure this is a direct image link (.jpg, .png, .webp) or use Upload Photo.
                        </p>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imageUrl.trim()}
                          alt="Product preview"
                          referrerPolicy="no-referrer"
                          onError={() => setUrlPreviewError(true)}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-[10px] border border-dashed border-border-subtle bg-offwhite/70 hover:border-forest cursor-pointer transition-colors">
                  <ImagePlus className="w-5 h-5 text-forest/75" />
                  <span className="text-xs font-medium text-forest">
                    Choose product photo from device
                  </span>
                  <span className="text-[11px] text-muted-copy">
                    PNG, JPG, WebP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setIsCompressingImage(true);
                      setDrawerError(null);
                      setUploadStats(null);
                      try {
                        const result = await compressProductImage(file);
                        if (uploadPreviewUrl) {
                          URL.revokeObjectURL(uploadPreviewUrl);
                        }
                        const ext = result.blob.type === "image/jpeg" ? "jpg" : "webp";
                        const safeSku =
                          (sku || "product").replace(/[^a-zA-Z0-9_-]/g, "") ||
                          "product";
                        setUploadPreviewUrl(result.previewUrl);
                        setUploadStats(
                          `Compressed (${result.originalSizeKb} KB → ${result.compressedSizeKb} KB ${ext.toUpperCase()}). Uploading to backend...`
                        );
                        const uploaded = await uploadMediaFile(
                          result.blob,
                          `${safeSku}.${ext}`
                        );
                        setImageUrl(uploaded.url);
                        setUploadStats(
                          `Uploaded & Ready (${result.originalSizeKb} KB → ${result.compressedSizeKb} KB ${ext.toUpperCase()})`
                        );
                      } catch (err) {
                        const msg =
                          err instanceof Error
                            ? err.message
                            : "Unable to upload selected image.";
                        setUploadStats(null);
                        setUploadPreviewUrl(null);
                        setDrawerError(`Photo upload failed: ${msg}`);
                        setErrorToast(`Photo upload failed: ${msg}`);
                      } finally {
                        setIsCompressingImage(false);
                      }
                    }}
                  />
                </label>
                {isCompressingImage && (
                  <p className="text-[11px] text-slate-copy">
                    Compressing &amp; uploading WebP image...
                  </p>
                )}
                {drawerError && (
                  <p className="text-[11px] font-medium text-[#9E2A2B] bg-[#FDECEC] border border-[#F4C2C2] rounded-[8px] px-2.5 py-1.5">
                    {drawerError}
                  </p>
                )}
                {uploadPreviewUrl && (
                  <div className="space-y-1.5">
                    <div className="h-28 w-full rounded-[10px] border border-border-subtle bg-offwhite overflow-hidden flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={uploadPreviewUrl}
                        alt="Selected upload preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {uploadStats && (
                      <p className="text-[11px] font-medium text-[#1B6B3A] bg-soft-green border border-light-green rounded-[8px] px-2.5 py-1">
                        {uploadStats}
                      </p>
                    )}
                    {imageUrl.trim() && (
                      <p className="text-[10.5px] text-muted-copy truncate">
                        Saved URL: {imageUrl.trim()}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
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
            disabled={isCompressingImage}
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
