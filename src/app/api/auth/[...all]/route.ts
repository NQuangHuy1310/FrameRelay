import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/features/auth/server/auth";

const handlers = toNextJsHandler((request) => getAuth().handler(request));
export const GET = handlers.GET;
export const POST = handlers.POST;
