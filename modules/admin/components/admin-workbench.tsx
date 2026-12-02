"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Prisma } from "@prisma/client";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PackageIcon,
  PlusIcon,
  ShoppingBagIcon,
  AlertTriangleIcon,
  ClockIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/format-inr";
import TakeOfflineSwitch from "@/modules/admin/components/take-offline-switch";
import AddImages from "@/modules/admin/components/add-image";
import DeleteProductButton from "@/modules/admin/components/delete-product-button";
import OrderStatusSelect from "@/modules/admin/components/order-status-select";
import RefundOrderButton from "@/modules/admin/components/refund-order-button";
import PriceEdit from "@/modules/admin/edit/price";
import DescriptionForm from "@/modules/admin/edit/description-form";
import { Badge } from "@/components/ui/badge";

export type AdminProductRow = Prisma.ProductGetPayload<{
  include: {
    category: true;
    images: true;
    videos: true;
  };
}> & {
  user?: { email?: string | null } | null;
};

export type AdminOrderRow = {
  id: string;
  status: string;
  total: number | string;
  paymentId: string;
  createdAt: string | Date;
  user?: { email?: string | null } | null;
  items: { productName?: string; quantity: number }[];
};

type Props = {
  products: AdminProductRow[];
  orders: AdminOrderRow[];
  productCount: number;
  orderCount: number;
  q?: string;
};

const PAGE_SIZES = [8, 15, 25, 50] as const;

const ORDER_STATUS_BADGE: Record<string, "emerald" | "amber" | "sky" | "rose" | "zinc"> = {
  delivered: "emerald",
  shipped: "sky",
  confirmed: "emerald",
  pending: "amber",
  cancelled: "rose",
  refunded: "zinc",
};

function paginate<T>(rows: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: rows.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    startIndex: rows.length === 0 ? 0 : start + 1,
    endIndex: Math.min(start + pageSize, rows.length),
  };
}

function PaginationBar({
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  label,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (next: number) => void;
  label: string;
}) {
  if (totalItems === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
      <span>
        Showing{" "}
        <strong className="font-medium text-zinc-900 dark:text-zinc-100">{startIndex}</strong>–
        <strong className="font-medium text-zinc-900 dark:text-zinc-100">{endIndex}</strong> of{" "}
        <strong className="font-medium text-zinc-900 dark:text-zinc-100">{totalItems}</strong>{" "}
        {label}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            Prev
          </button>
          <span className="px-2 font-medium text-zinc-800 dark:text-zinc-200">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Next
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminWorkbench({ products, orders, productCount, orderCount, q }: Props) {
  const [activeTab, setActiveTab] = useState<"all" | "products" | "orders">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "low" | "out">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [pageSize, setPageSize] = useState<number>(8);
  const [prodPage, setProdPage] = useState<number>(1);
  const [ordPage, setOrdPage] = useState<number>(1);

  const categories = useMemo(() => {
    const names = Array.from(
      new Set(products.map((p) => p.category?.name).filter((n): n is string => Boolean(n)))
    ).sort();
    return ["All", ...names];
  }, [products]);

  const lowStockCount = useMemo(() => products.filter((p) => p.stockQty <= 5).length, [products]);
  const pendingOrConfirmedCount = useMemo(
    () => orders.filter((o) => o.status === "pending" || o.status === "confirmed").length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== "All" && p.category?.name !== categoryFilter) return false;
      if (stockFilter === "in" && (p.availability !== "IN_STOCK" || p.stockQty <= 0)) return false;
      if (stockFilter === "low" && p.stockQty > 5) return false;
      if (stockFilter === "out" && p.availability !== "OUT_OF_STOCK" && p.stockQty > 0)
        return false;
      return true;
    });
  }, [products, categoryFilter, stockFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      return true;
    });
  }, [orders, statusFilter]);

  const pagedProducts = paginate(filteredProducts, prodPage, pageSize);
  const pagedOrders = paginate(filteredOrders, ordPage, pageSize);

  const showProducts = activeTab === "all" || activeTab === "products";
  const showOrders = activeTab === "all" || activeTab === "orders";

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Catalog Products</span>
            <PackageIcon className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {productCount}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Low Stock (≤ 5)</span>
            <AlertTriangleIcon
              className={cn("h-4 w-4", lowStockCount > 0 ? "text-amber-500" : "text-zinc-400")}
            />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {lowStockCount}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Orders</span>
            <ShoppingBagIcon className="h-4 w-4 text-zinc-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {orderCount}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Needs Fulfillment</span>
            <ClockIcon className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">
            {pendingOrConfirmedCount}
          </p>
        </div>
      </div>

      {/* View Switcher & Rows-per-page */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Admin sections"
          className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
        >
          {(
            [
              { id: "all", label: "All" },
              { id: "products", label: `Products (${filteredProducts.length})` },
              { id: "orders", label: `Orders (${filteredOrders.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition",
                activeTab === tab.id
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <label htmlFor="admin-page-size">Rows per page</label>
          <select
            id="admin-page-size"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setProdPage(1);
              setOrdPage(1);
            }}
            className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {PAGE_SIZES.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Section */}
      {showProducts && (
        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Products</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Edit pricing, media, descriptions, and availability inline.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter products by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setProdPage(1);
                }}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter products by stock"
                value={stockFilter}
                onChange={(e) => {
                  setStockFilter(e.target.value as "all" | "in" | "low" | "out");
                  setProdPage(1);
                }}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <option value="all">All Stock</option>
                <option value="in">In Stock</option>
                <option value="low">Low Stock (≤ 5)</option>
                <option value="out">Out of Stock</option>
              </select>
              <Link
                href="/admin/create-product"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                Add Product
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table
              className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800"
              data-testid="admin-products-table"
            >
              <thead className="bg-zinc-50/80 dark:bg-zinc-950/40">
                <tr>
                  <th className="py-3 pr-3 pl-5 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Product
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Price
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Stock
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Created by
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Images
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Description
                  </th>
                  <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Online
                  </th>
                  <th className="py-3 pr-5 pl-3 text-right text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Delete
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {pagedProducts.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-sm text-zinc-500">
                      {q ? `No products found matching “${q}”` : "No products found"}
                    </td>
                  </tr>
                ) : (
                  pagedProducts.items.map((product) => {
                    const thumb = product.thumbnail || product.images[0]?.url;
                    return (
                      <tr
                        key={product.id}
                        className={cn(
                          "transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40",
                          product.images.length === 0 && "bg-red-50/60 dark:bg-red-950/20"
                        )}
                      >
                        <td className="py-3.5 pr-3 pl-5">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800">
                              {thumb ? (
                                <Image
                                  src={thumb}
                                  alt={product.name}
                                  width={40}
                                  height={40}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-400">
                                  N/A
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/products/${product.id}`}
                                className="block max-w-[220px] truncate text-sm font-medium text-zinc-900 hover:text-blue-600 hover:underline dark:text-zinc-100 dark:hover:text-blue-400"
                              >
                                {product.name}
                              </Link>
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                                <span>{product.category?.name || "Uncategorized"}</span>
                                {product.tag && (
                                  <>
                                    <span>·</span>
                                    <Badge color="zinc">{product.tag}</Badge>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-sm whitespace-nowrap text-zinc-700 dark:text-zinc-300">
                          <div className="inline-flex items-center gap-1">
                            <span>₹</span>
                            <PriceEdit productId={product.id} price={Number(product.price)} />
                          </div>
                        </td>
                        <td className="px-3 py-3.5 text-xs whitespace-nowrap">
                          <Badge
                            color={
                              product.stockQty <= 0
                                ? "rose"
                                : product.stockQty <= 5
                                  ? "amber"
                                  : "emerald"
                            }
                          >
                            {product.stockQty} left
                          </Badge>
                          <div className="mt-1 text-[11px] text-zinc-400">
                            {product.shippingTime}
                          </div>
                        </td>
                        <td
                          className="px-3 py-3.5 text-xs whitespace-nowrap text-zinc-500 dark:text-zinc-400"
                          data-testid="product-creator"
                        >
                          {product.user?.email ?? "N/A"}
                        </td>
                        <td className="px-3 py-3.5 text-xs whitespace-nowrap text-zinc-600 dark:text-zinc-300">
                          {product.images.length === 0 ? (
                            <AddImages product={product} />
                          ) : (
                            <Badge color="zinc">{product.images.length} img</Badge>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-sm whitespace-nowrap text-zinc-500">
                          <DescriptionForm
                            productId={product.id}
                            description={product.description}
                            shortDescription={product.shortDescription}
                          />
                        </td>
                        <td className="px-3 py-3.5 text-right whitespace-nowrap">
                          <TakeOfflineSwitch product={product} />
                        </td>
                        <td className="py-3.5 pr-5 pl-3 text-right whitespace-nowrap">
                          <DeleteProductButton productId={product.id} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            page={pagedProducts.page}
            totalPages={pagedProducts.totalPages}
            totalItems={filteredProducts.length}
            startIndex={pagedProducts.startIndex}
            endIndex={pagedProducts.endIndex}
            onPageChange={setProdPage}
            label="products"
          />
        </section>
      )}

      {/* Orders Section */}
      {showOrders && (
        <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Orders</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Track fulfillment statuses, Razorpay payment IDs, and issue refunds.
              </p>
            </div>
            <select
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setOrdPage(1);
              }}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table
              className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800"
              data-testid="admin-orders-table"
            >
              <thead className="bg-zinc-50/80 dark:bg-zinc-950/40">
                <tr>
                  <th className="py-3 pr-3 pl-5 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Order
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Customer
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Items
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Total
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Payment ID
                  </th>
                  <th className="py-3 pr-5 pl-3 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    Status & Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {pagedOrders.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-zinc-500">
                      No orders yet
                    </td>
                  </tr>
                ) : (
                  pagedOrders.items.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                    >
                      <td className="py-3.5 pr-3 pl-5 text-sm font-medium whitespace-nowrap text-zinc-900 dark:text-zinc-100">
                        <div>#{String(order.id).slice(0, 8)}</div>
                        <div className="text-[11px] font-normal text-zinc-400">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-xs whitespace-nowrap text-zinc-600 dark:text-zinc-300">
                        {order.user?.email ?? "N/A"}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-zinc-600 dark:text-zinc-300 max-w-xs">
                        <div className="truncate">
                          {order.items.map((item, index) => (
                            <span key={index}>
                              {index > 0 && ", "}
                              {item.productName || "Unknown product"} × {item.quantity}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-sm font-medium tabular-nums whitespace-nowrap text-zinc-900 dark:text-zinc-100">
                        {formatINR(Number(order.total))}
                      </td>
                      <td className="px-3 py-3.5 text-xs whitespace-nowrap">
                        {order.paymentId ? (
                          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {order.paymentId}
                          </code>
                        ) : (
                          <span className="text-zinc-400">Unpaid</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-5 pl-3 text-sm whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Badge color={ORDER_STATUS_BADGE[order.status] ?? "zinc"}>
                            {order.status}
                          </Badge>
                          <OrderStatusSelect orderId={order.id} status={order.status} />
                          {["confirmed", "shipped", "delivered"].includes(order.status) &&
                            order.paymentId && <RefundOrderButton orderId={order.id} />}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            page={pagedOrders.page}
            totalPages={pagedOrders.totalPages}
            totalItems={filteredOrders.length}
            startIndex={pagedOrders.startIndex}
            endIndex={pagedOrders.endIndex}
            onPageChange={setOrdPage}
            label="orders"
          />
        </section>
      )}
    </div>
  );
}
