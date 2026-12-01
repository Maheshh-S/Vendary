"use client";
import { Session } from "next-auth";
import React from "react";
import {
  Dropdown,
  DropdownButton,
  DropdownDivider,
  DropdownHeader,
  DropdownItem,
  DropdownMenu,
} from "@/components/ui/dropdown";
import { ChevronDownIcon } from "@heroicons/react/16/solid";
import Image from "next/image";
import { signOut } from "next-auth/react";

type Props = {
  session: Session | null;
};

const UserButton = ({ session }: Props) => {
  return (
    <Dropdown>
      <DropdownButton outline aria-label="Account menu">
        <Image
          src={session?.user?.image || "/default-profile-pic.png"}
          alt="User Avatar"
          width={32}
          height={32}
          className="h-7 w-7 rounded-full object-cover"
          priority
        />
        <ChevronDownIcon />
      </DropdownButton>
      <DropdownMenu anchor="bottom end">
        {(session?.user?.name || session?.user?.email) && (
          <>
            <DropdownHeader>
              {session?.user?.name && (
                <div
                  data-testid="header-user-name"
                  className="truncate text-sm font-medium text-zinc-900 dark:text-white"
                >
                  {session.user.name}
                </div>
              )}
              {session?.user?.email && (
                <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {session.user.email}
                </div>
              )}
            </DropdownHeader>
            <DropdownDivider />
          </>
        )}
        <DropdownItem href="/account">
          <span>Account settings</span>
        </DropdownItem>
        <DropdownItem href="/account/addresses">
          <span>Saved addresses</span>
        </DropdownItem>
        <DropdownItem href="/my-orders">
          <span>My Orders</span>
        </DropdownItem>
        <DropdownItem href="/wishlist">
          <span>Wishlist</span>
        </DropdownItem>
        <DropdownItem
          onClick={() => {
            signOut({ callbackUrl: "/" });
          }}
        >
          <span>Log out</span>
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
};

export default UserButton;
