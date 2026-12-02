import Link from "next/link";

/**
 * One search box for both admin tables. A plain GET form: submitting resets
 * `page` (the results change) and keeps the dashboard server-rendered.
 */
export default function AdminSearchControls({ q = "" }: { q?: string }) {
  return (
    <form
      action="/admin"
      method="get"
      role="search"
      className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900"
    >
      <label htmlFor="admin-search" className="sr-only">
        Search products and orders
      </label>
      <input
        id="admin-search"
        name="q"
        type="search"
        defaultValue={q}
        maxLength={100}
        placeholder="Search products (name, tag) or orders (id, payment id, email)"
        className="w-full flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 shadow-xs transition-colors placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
        data-testid="admin-search-input"
      />
      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Search
        </button>
        {q && (
          <Link
            href="/admin"
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}
