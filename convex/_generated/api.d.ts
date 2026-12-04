/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth_index from "../auth/index.js";
import type * as auth_jwt from "../auth/jwt.js";
import type * as auth_oauth from "../auth/oauth.js";
import type * as auth_oauthTypes from "../auth/oauthTypes.js";
import type * as auth_sessionHelper from "../auth/sessionHelper.js";
import type * as books_mutations from "../books/mutations.js";
import type * as books_queries from "../books/queries.js";
import type * as chat_mutations from "../chat/mutations.js";
import type * as chat_queries from "../chat/queries.js";
import type * as rag_askBook from "../rag/askBook.js";
import type * as rag_chunker from "../rag/chunker.js";
import type * as rag_cohere from "../rag/cohere.js";
import type * as rag_ingestPdf from "../rag/ingestPdf.js";
import type * as rag_mutations from "../rag/mutations.js";
import type * as rateLimits from "../rateLimits.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "auth/index": typeof auth_index;
  "auth/jwt": typeof auth_jwt;
  "auth/oauth": typeof auth_oauth;
  "auth/oauthTypes": typeof auth_oauthTypes;
  "auth/sessionHelper": typeof auth_sessionHelper;
  "books/mutations": typeof books_mutations;
  "books/queries": typeof books_queries;
  "chat/mutations": typeof chat_mutations;
  "chat/queries": typeof chat_queries;
  "rag/askBook": typeof rag_askBook;
  "rag/chunker": typeof rag_chunker;
  "rag/cohere": typeof rag_cohere;
  "rag/ingestPdf": typeof rag_ingestPdf;
  "rag/mutations": typeof rag_mutations;
  rateLimits: typeof rateLimits;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
