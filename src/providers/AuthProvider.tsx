"use client";

import { useRouter, usePathname } from "next/navigation";
import { AuthProviderProps } from "@/context/types";
import { useCallback, useEffect, useState } from "react";
import { clearLocalStorage, validateToken } from "@/utils/AuthUtils";
import { ParsedJWTType } from "@/app/login/types";
import { jwtDecode } from "jwt-decode";
import { LOGIN_PATH, PUBLIC_PATHS } from "@/utils/routes";
import { AuthContext } from "@/context/AuthContext";

const safe = (key: string) =>
    typeof window !== "undefined" ? localStorage.getItem(key) : null;

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const router   = useRouter();
    const pathname = usePathname();

    const [accessToken, setAccessToken] = useState<string | null>(() => safe("accessToken"));
    const [userID,  setUserID]  = useState<number | null>(() => {
        const s = safe("userId");
        return s ? parseInt(s, 10) : null;
    });
    const [userRoles, setUserRoles] = useState<string[] | null>(() => {
        const s = safe("roles");
        return s ? JSON.parse(s) : null;
    });
    //name from JWT "name" claim, or email from "sub" as fallback
    const [userName, setUserName] = useState<string | null>(() => safe("userName"));

    const isLoggedIn = useCallback(
        (): boolean => !!accessToken && validateToken(accessToken),
        [accessToken]
    );

    const setAuthData = (token: string) => {
        if (!validateToken(token)) {
            setAccessToken(null);
            router.replace(LOGIN_PATH);
            return;
        }
        try {
            const info: ParsedJWTType = jwtDecode<ParsedJWTType>(token);
            if (info?.userId && info?.roles) {
                const rolesArr  = Array.isArray(info.roles) ? info.roles : [info.roles];
                // prefer the "name" claim, fall back to email (sub)
                const resolvedName = info.name ?? info.sub ?? null;

                setAccessToken(token);
                setUserID(info.userId);
                setUserRoles(rolesArr);
                setUserName(resolvedName);

                localStorage.setItem("accessToken", token);
                localStorage.setItem("userId",      info.userId.toString());
                localStorage.setItem("roles",        JSON.stringify(rolesArr));
                if (resolvedName) localStorage.setItem("userName", resolvedName);
            } else {
                router.replace(LOGIN_PATH);
            }
        } catch {
            router.replace(LOGIN_PATH);
        }
    };

    const validateJwtToken = async (): Promise<boolean> =>
        accessToken ? validateToken(accessToken) : false;

    useEffect(() => {
        if (!isLoggedIn()) {
            clearLocalStorage();
            setAccessToken(null);
            setUserName(null);
            const isPublic = PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + "/"));
            if (!isPublic) router.replace(LOGIN_PATH);
        }
    }, [accessToken, isLoggedIn, pathname]);

    return (
        <AuthContext.Provider
            value={{ isLoggedIn, accessToken, setAccessToken, setAuthData, userID, userRoles, userName, validateJwtToken }}
        >
            {children}
        </AuthContext.Provider>
    );
};