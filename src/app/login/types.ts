export type LoginFormInputs = {
    email: string;
    password: string;
};

export type LoginSuccessResponseType = {
    access_token: string;
    refresh_token: string;
    role: string;
};

export type ParsedJWTType = {
    userId: number;
    roles: string[];
    name?: string;
    sub?: string;
    exp?: number;
} | undefined;