import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";
import { serializePrismaObject } from "@/lib/db/serializer";
import AdminSearchControls from "@/modules/admin/components/admin-search-controls";
import AdminWorkbench from "@/modules/admin/components/admin-workbench";
import {
  ADMIN_PAGE_SIZE,
  adminHref,
  adminSkip,
  buildAdminOrderWhere,
  buildAdminProductWhere,
  parseAdminSearchQuery,
} from "@/lib/admin/search";
import { Pagination, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

const totalPagesFor = (count: number): number => Math.max(1, Math.ceil(count / ADMIN_PAGE_SIZE));

type SearchParams = {
  q?: string | string[];
  page?: string | string[];
};

type Props = {
  searchParams: Promise<SearchParams>;
};

export default async function AdminPage({ searchParams }: Props) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const { q, page } = parseAdminSearchQuery(await searchParams);

  const productWhere = buildAdminProductWhere(q);
  const orderWhere = buildAdminOrderWhere(q);
  const [productCount, orderCount] = await Promise.all([
    prisma.product.count({ where: productWhere }),
    prisma.order.count({ where: orderWhere }),
  ]);
  const productPages = totalPagesFor(productCount);
  const orderPages = totalPagesFor(orderCount);
  const productPage = Math.min(page, productPages);
  const orderPage = Math.min(page, orderPages);

  const [products, orders] = await Promise.all([
    prisma.product.findMany({
      where: productWhere,
      include: {
        category: true,
        images: true,
        videos: true,
        user: { select: { email: true } },
      },
      orderBy: { name: "asc" },
      take: ADMIN_PAGE_SIZE,
      skip: adminSkip(productPage),
    }),
    prisma.order.findMany({
      where: orderWhere,
      include: {
        user: {
          select: {
            email: true,
          },
        },
        items: true,
        address: true,
      },
      orderBy: { createdAt: "desc" },
      take: ADMIN_PAGE_SIZE,
      skip: adminSkip(orderPage),
    }),
  ]);

  const serializedProducts = products.map(serializePrismaObject);
  const serializedOrders = orders.map(serializePrismaObject);

  return (
    <div className="mx-auto my-8 min-h-screen max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Store Operations
          </h1>
          <p
            className="mt-1 text-sm text-zinc-500 dark:text-zinc-400"
            data-testid="admin-search-summary"
          >
            {q
              ? `${productCount} product${productCount === 1 ? "" : "s"} and ${orderCount} order${orderCount === 1 ? "" : "s"} matching “${q}”.`
              : `${productCount} product${productCount === 1 ? "" : "s"} · ${orderCount} order${orderCount === 1 ? "" : "s"}.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/analytics"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Analytics
          </Link>
          <Link
            href="/admin/coupons"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Coupons
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <AdminSearchControls q={q} />
      </div>

      <div className="mt-6">
        <AdminWorkbench
          products={serializedProducts}
          orders={serializedOrders}
          productCount={productCount}
          orderCount={orderCount}
          q={q}
        />
      </div>

      {(productPages > 1 || orderPages > 1) && (
        <Pagination className="mt-6 items-center justify-between">
          <PaginationPrevious href={page > 1 ? adminHref(page - 1, q) : null} />
          <span className="text-xs text-zinc-500">
            Server batch {page} of {Math.max(productPages, orderPages)}
          </span>
          <PaginationNext
            href={page < Math.max(productPages, orderPages) ? adminHref(page + 1, q) : null}
          />
        </Pagination>
      )}
    </div>
  );
}
