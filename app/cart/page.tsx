"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DescriptionDetails,
  DescriptionList,
  DescriptionTerm,
} from "@/components/ui/description-list";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogBody, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useCart from "@/hooks/use-cart";
import { useCartQuote } from "@/hooks/use-cart-quote";
import { ShoppingBagIcon, ArrowRightIcon } from "@heroicons/react/20/solid";
import { HeartIcon, Trash2Icon } from "lucide-react";
import Checkout from "@/modules/products/components/checkout";
import { CheckoutSession } from "@/modules/products/types/checkout";
import { formatPrice } from "@/lib/locales";
import { useLocale } from "@/providers/locale-provider";
import { computeOrderTotals, GST_RATE } from "@/lib/money";
import { MAX_CART_QUANTITY } from "@/lib/cart";
import { getWishlist, type WishlistItemView } from "@/actions/wishlist";
import {
  hasBlockingQuoteIssue,
  quoteLineIssueLabel,
  shouldBlockCheckout,
} from "@/schemas/cart/quote-schema";
import QuoteBanner from "@/modules/checkout/components/_quote-banner";

export default function CartPage() {
  const { items: cartItems, addItem, updateQuantity, removeItem } = useCart();
  const queryClient = useQueryClient();
  const { locale } = useLocale();
  const fmt = (amount: number | string) => formatPrice(amount, locale);
  const fmtPaise = (paise: number) => fmt(paise / 100);
  const [checkoutConfirm, setCheckoutConfirm] = useState(false);

  const wishlistQuery = useQuery({
    queryKey: ["cart-wishlist"],
    queryFn: async () => {
      const res = await getWishlist();
      return res.ok ? res.data : [];
    },
    staleTime: 60_000,
  });
  const wishlistItems: WishlistItemView[] = wishlistQuery.data ?? [];

  const handleMoveFromWishlist = (item: WishlistItemView) => {
    const added = addItem({
      id: item.productId,
      name: item.name,
      unitPaise: Math.round(item.price * 100),
      quantity: 1,
      images: item.thumbnail ? [{ src: item.thumbnail }] : [],
    });
    if (added) {
      toast.success(`Added ${item.name} to cart`);
      void queryClient.invalidateQueries({ queryKey: ["cart-wishlist"] });
    }
  };

  const quoteQuery = useCartQuote(
    cartItems.map((item) => ({ productId: item.id, quantity: item.quantity }))
  );
  const quote = quoteQuery.quote;
  const blocking = hasBlockingQuoteIssue(quote);
  // Loading/errored quotes are blocking too: never open checkout on prices the
  // server has not confirmed.
  const checkoutBlocked = shouldBlockCheckout({
    quote,
    isLoading: quoteQuery.isLoading,
    errorMessage: quoteQuery.errorMessage,
  });
  const quoteByProductId = new Map((quote?.lines ?? []).map((line) => [line.productId, line]));

  // The server quote is authoritative whenever it is available; before it
  // resolves (or if it fails) the local paise cart renders a best-effort total.
  const totals =
    quote ??
    computeOrderTotals(
      cartItems.map((item) => ({
        unitPaise: item.unitPaise,
        quantity: item.quantity,
      }))
    );

  const checkoutSession: CheckoutSession = {
    line_items: cartItems.map((item) => {
      const quoteLine = quoteByProductId.get(item.id);
      const image = quoteLine?.image ?? item.images[0]?.src;
      return {
        productId: item.id,
        price_data: {
          currency: "inr",
          product_data: {
            name: quoteLine?.name || item.name,
            images: image ? [image] : [],
          },
          // Display only — the server never charges this value.
          unit_amount: quoteLine?.unitPaise ?? item.unitPaise,
        },
        quantity: item.quantity,
      };
    }),
  };

  return (
    <div className="w-full min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {cartItems.length === 0 ? (
          <div className="rounded-xl bg-white p-8 shadow-lg dark:bg-zinc-800">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex flex-col items-center md:items-start justify-center text-center md:text-left max-w-sm">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                  <ShoppingBagIcon className="h-10 w-10 text-blue-600 dark:text-blue-300" />
                </div>

                <h2 className="mt-6 text-2xl font-bold text-zinc-900 dark:text-white">
                  Your cart is waiting to be filled
                </h2>

                <p className="mt-3 text-zinc-600 dark:text-zinc-400">
                  Discover our curated collection of products and add your favorites to your cart.
                </p>

                <Button
                  className="mt-8 px-6 py-2.5 flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700"
                  href={"/"}
                >
                  Browse Products
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </div>

              <div className="relative">
                <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 opacity-20 blur-sm"></div>
                <div className="relative">
                  <Image
                    src="/assets/empty-cart.png"
                    alt="Empty Cart"
                    width={320}
                    height={320}
                    className="rounded-xl shadow-md"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <QuoteBanner
              quote={quote}
              localLines={cartItems.map((item) => ({
                productId: item.id,
                unitPaise: item.unitPaise,
              }))}
              errorMessage={quoteQuery.errorMessage}
              isLoading={quoteQuery.isLoading}
              onRetry={() => {
                void quoteQuery.refetch();
              }}
            />

            {/* Quote-level blocker that is not a per-line issue, e.g. the ₹1
                Razorpay floor for a coupon-less cart. Rendered here so the
                disabled checkout button always has a visible reason. */}
            {quote?.couponError && (
              <div
                role="status"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
              >
                {quote.couponError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="rounded-xl bg-white shadow-sm ring-1 ring-zinc-950/10 dark:bg-zinc-800 dark:ring-white/10">
                  <ul className="divide-y divide-zinc-200 dark:divide-zinc-700">
                    {cartItems.map((item) => {
                      const quoteLine = quoteByProductId.get(item.id);
                      const unitPaise = quoteLine?.unitPaise ?? item.unitPaise;
                      const imageSrc = quoteLine?.image ?? item.images[0]?.src;
                      return (
                        <li key={item.id} className="flex py-6 px-6">
                          <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-700">
                            <Image
                              height={100}
                              width={100}
                              src={imageSrc || "/assets/empty-cart.png"}
                              alt={quoteLine?.name || item.name}
                              className="h-full w-full object-cover object-center"
                            />
                          </div>

                          <div className="ml-4 flex flex-1 flex-col">
                            <div>
                              <div className="flex justify-between text-base font-medium text-zinc-900 dark:text-white">
                                <h3>
                                  <Link
                                    href={`/products/${item.id}`}
                                    className="hover:text-blue-600 dark:hover:text-blue-400"
                                  >
                                    {quoteLine?.name || item.name}
                                  </Link>
                                </h3>
                                <p className="ml-4">{fmtPaise(unitPaise * item.quantity)}</p>
                              </div>
                              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                                {fmtPaise(unitPaise)} each
                              </p>
                              {quoteLine?.issue && (
                                <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                                  {quoteLineIssueLabel(quoteLine)}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-1 items-end justify-between text-sm">
                              <div className="flex items-center space-x-2">
                                <span className="text-zinc-600 dark:text-zinc-400">Qty</span>
                                <div className="flex items-center border border-zinc-300 rounded dark:border-zinc-600">
                                  <button
                                    type="button"
                                    className="px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-700"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                  >
                                    -
                                  </button>
                                  <span className="px-3 py-1 text-zinc-800 dark:text-zinc-200">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    className="px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-700"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    disabled={item.quantity >= MAX_CART_QUANTITY}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <Button
                                type="button"
                                outline
                                aria-label={`Remove ${quoteLine?.name || item.name}`}
                                onClick={() => removeItem(item.id)}
                              >
                                <Trash2Icon size={16} />
                              </Button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-6">
                  <Button href="/products" color="light" className="w-full sm:w-auto">
                    Continue Shopping
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-zinc-950/10 dark:bg-zinc-800 dark:ring-white/10">
                  <h2 className="text-lg font-medium text-zinc-900 dark:text-white">
                    Order Summary
                  </h2>

                  <DescriptionList className="mt-6">
                    <DescriptionTerm>Subtotal</DescriptionTerm>
                    <DescriptionDetails>{fmtPaise(totals.subtotalPaise)}</DescriptionDetails>

                    <DescriptionTerm>Shipping</DescriptionTerm>
                    <DescriptionDetails>Free</DescriptionDetails>

                    <DescriptionTerm>Tax ({(GST_RATE * 100).toFixed(0)}%)</DescriptionTerm>
                    <DescriptionDetails>{fmtPaise(totals.taxPaise)}</DescriptionDetails>

                    <DescriptionTerm className="!border-t-2 pt-4 font-medium text-zinc-900 dark:text-white">
                      Total
                    </DescriptionTerm>
                    <DescriptionDetails className="!border-t-2 pt-4 font-medium text-zinc-900 dark:text-white">
                      {fmtPaise(totals.totalPaise)}
                    </DescriptionDetails>
                  </DescriptionList>

                  <Button
                    className="mt-6 w-full py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
                    color="sky"
                    disabled={checkoutBlocked}
                    onClick={() => setCheckoutConfirm(true)}
                  >
                    {quoteQuery.isLoading ? "Checking prices…" : "Proceed to Checkout"}
                  </Button>
                  {quoteQuery.errorMessage ? (
                    <p className="mt-2 text-center text-xs text-amber-700 dark:text-amber-400">
                      We couldn&apos;t verify current prices. Retry above before checking out.
                    </p>
                  ) : blocking ? (
                    <p className="mt-2 text-center text-xs text-red-600 dark:text-red-400">
                      Fix the items above to continue.
                    </p>
                  ) : quoteQuery.isLoading ? (
                    <p className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
                      Confirming prices and stock with the server…
                    </p>
                  ) : null}

                  <div className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    <p>Payments powered by Razorpay — UPI, cards and netbanking</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {wishlistItems.length > 0 && (
          <section className="mt-10" aria-labelledby="cart-wishlist-heading">
            <div className="flex items-center justify-between">
              <h2
                id="cart-wishlist-heading"
                className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-white"
              >
                <HeartIcon className="h-5 w-5 text-rose-500" />
                Saved in your Wishlist ({wishlistItems.length})
              </h2>
              <Link
                href="/wishlist"
                className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                View all
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {wishlistItems.map((item) => {
                const inCart = cartItems.some((c) => c.id === item.productId);
                const outOfStock = item.availability === "OUT_OF_STOCK" || item.stockQty <= 0;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl bg-white p-4 shadow-sm ring-1 ring-zinc-950/10 dark:bg-zinc-800 dark:ring-white/10"
                  >
                    <Link href={`/products/${item.productId}`} className="group block">
                      <div className="aspect-square w-full overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-700">
                        <Image
                          src={item.thumbnail || "/assets/empty-cart.png"}
                          alt={item.name}
                          width={240}
                          height={240}
                          className="h-full w-full object-cover object-center transition group-hover:opacity-85"
                        />
                      </div>
                      <h3 className="mt-3 truncate text-sm font-medium text-zinc-900 dark:text-white">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        {fmt(item.price)}
                      </p>
                    </Link>
                    <Button
                      type="button"
                      outline
                      disabled={outOfStock || inCart}
                      onClick={() => handleMoveFromWishlist(item)}
                      className="mt-3 w-full text-xs"
                    >
                      {outOfStock ? "Out of stock" : inCart ? "In cart" : "Add to cart"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Improved checkout confirmation dialog */}
        <Dialog open={checkoutConfirm} onClose={() => setCheckoutConfirm(false)}>
          <DialogTitle>Ready to Complete Your Purchase?</DialogTitle>
          <DialogBody className="pt-6">
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 dark:text-blue-300">Order Summary</h3>
                <div className="mt-2 flex justify-between text-sm">
                  <span>Items ({cartItems.length}):</span>
                  <span className="font-medium">{fmtPaise(totals.subtotalPaise)}</span>
                </div>
                <div className="mt-1 flex justify-between text-sm">
                  <span>Tax:</span>
                  <span className="font-medium">{fmtPaise(totals.taxPaise)}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700 flex justify-between font-medium">
                  <span>Total:</span>
                  <span className="text-lg">{fmtPaise(totals.totalPaise)}</span>
                </div>
              </div>

              <p className="text-zinc-600 dark:text-zinc-400">
                In the next step, you&apos;ll enter your shipping and payment information to
                complete your purchase.
              </p>

              <div className="flex items-center space-x-2 text-sm text-zinc-500 dark:text-zinc-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                <span>Secure checkout with SSL encryption</span>
              </div>
            </div>
          </DialogBody>
          <DialogActions className="border-t flex items-center justify-center border-zinc-200 dark:border-zinc-700 pt-4">
            <div className="flex items-center justify-center space-x-4">
              <Checkout checkoutSession={checkoutSession} />
            </div>
          </DialogActions>
        </Dialog>
      </div>
    </div>
  );
}
