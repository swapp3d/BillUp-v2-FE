"use client";

import Link from "next/link";
import Image from "next/image";
import { useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AuthContext } from "@/context/AuthContext";
import { AuthContextType } from "@/context/types";
import { ROLE_CLIENT, ROLE_COMPANY } from "@/utils/roleConstants";
import { useAuthentication } from "@/hooks/useAuthentication";
import {
    HOME_PATH, LOGIN_PATH, MAIN_PAGE,
    BILLS_PAGE, RESIDENCIES_PAGE, COMPANY_DASHBOARD_PAGE,
} from "@/utils/routes";

const NavLinkItem = ({ href, label, pathname }: { href: string; label: string; pathname: string }) => {
    const [isHovered, setIsHovered] = useState(false);

    const active = pathname === href || pathname.startsWith(href + "/");
    const isActiveOrHovered = active || isHovered;

    return (
        <Link
            href={href}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                position:       "relative",
                height:         "102%",
                display:        "flex",
                alignItems:     "center",
                padding:        "0 10px",
                fontFamily:     "var(--font-heading)",
                fontWeight:     600,
                fontSize:       "0.88rem",
                letterSpacing:  "0.015em",
                color:          isActiveOrHovered ? "#C892DF" : "#374151",
                textDecoration: "none",
                transition:     "color 0.17s ease",
            }}
        >

            <span style={{
                transform:  isHovered ? "scale(1.05)" : "scale(1)",
                transition: "transform 0.14s ease",
            }}>
                {label}
            </span>

            <span
                style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    width: "100%",
                    height: "3px",
                    backgroundColor: "#C892DF",
                    borderRadius: "2px",
                    transform: isActiveOrHovered ? "scaleX(1)" : "scaleX(0)",
                    transformOrigin: "center",
                    transition: "transform 0.3s ease",
                    boxShadow: isActiveOrHovered ? "0px -4px 8px 1px rgba(200, 146, 223, 0.5)" : "none",
                }}
            />
        </Link>
    );
};


export default function Navbar() {
    const { isLoggedIn, userRoles } = useContext(AuthContext) as AuthContextType;
    const { logout } = useAuthentication();
    const router   = useRouter();
    const pathname = usePathname();

    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    const loggedIn  = mounted && isLoggedIn();
    const isClient  = loggedIn && userRoles?.includes(ROLE_CLIENT);
    const isCompany = loggedIn && userRoles?.includes(ROLE_COMPANY);

    const handleSignOut = async () => {
        await logout();
        router.replace(HOME_PATH);
    };

    return (
        <nav style={navStyle}>
            <div style={innerStyle}>
                <Link
                    href={loggedIn ? MAIN_PAGE : HOME_PATH}
                    style={{ display: "flex", alignItems: "center", marginRight: "1.5rem", textDecoration: "none" }}
                >
                    <Image src="/logo.svg" alt="BillUp" width={110} height={36} priority style={{ display: "block" }} />
                </Link>

                <div style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1, height: "100%" }}>
                    {mounted && !loggedIn  && <NavLinkItem href={LOGIN_PATH}             label="Log In"      pathname={pathname} />}
                    {isClient              && <NavLinkItem href={BILLS_PAGE}             label="Bills"       pathname={pathname} />}
                    {isClient              && <NavLinkItem href={RESIDENCIES_PAGE}       label="Residencies" pathname={pathname} />}
                    {isCompany             && <NavLinkItem href={COMPANY_DASHBOARD_PAGE} label="Dashboard"   pathname={pathname} />}
                </div>

                {mounted && loggedIn && (
                    <button
                        onClick={handleSignOut}
                        style={{
                            fontFamily:   "var(--font-heading)",
                            fontWeight:   600,
                            fontSize:     "0.88rem",
                            color:        "#374151",
                            background:   "none",
                            border:       "none",
                            cursor:       "pointer",
                            padding:      "5px 10px",
                            borderRadius: "6px",
                            transition:   "color 0.17s ease, transform 0.14s ease",
                        }}
                        onMouseEnter={e => {
                            const el = e.currentTarget as HTMLElement;
                            el.style.color     = "#ef4444";
                            el.style.transform = "scale(1.05)";
                        }}
                        onMouseLeave={e => {
                            const el = e.currentTarget as HTMLElement;
                            el.style.color     = "#374151";
                            el.style.transform = "scale(1)";
                        }}
                    >
                        Log Out
                    </button>
                )}
            </div>
        </nav>
    );
}

const navStyle: React.CSSProperties = {
    position:             "sticky",
    top:                  0,
    zIndex:               1300,
    backgroundColor:      "rgba(255,255,255,0.8)",
    backdropFilter:       "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    boxShadow:            "0 2px 16px rgba(0,0,0,0.09)",
    borderBottom:         "1px solid rgba(0,0,0,0.05)",
};

const innerStyle: React.CSSProperties = {
    maxWidth:   "1280px",
    margin:     "0 auto",
    padding:    "0 1.5rem",
    height:     "64px",
    display:    "flex",
    alignItems: "center",
    gap:        "4px",
};