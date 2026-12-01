import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/global/logo";
import { SearchDialog } from "@/modules/shopping/components/shopping-nav/search-input";
import UserButton from "@/modules/shopping/components/shopping-nav/user-button";
import Link from "next/link";

const AdminHeader = async () => {
  const session = await auth();
  return (
    <header className="relative border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <nav aria-label="Top">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Logo link="/admin" />
              <Badge color="zinc">Admin</Badge>
            </div>

            <div className="flex flex-1 items-center justify-end gap-4 sm:gap-6">
              <Link
                href="/"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
              >
                Storefront
              </Link>
              <Link
                href="/admin/analytics"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
              >
                Analytics
              </Link>
              <Link
                href="/admin/coupons"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
              >
                Coupons
              </Link>
              <div className="hidden sm:block">
                <SearchDialog />
              </div>
              <UserButton session={session} />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default AdminHeader;
