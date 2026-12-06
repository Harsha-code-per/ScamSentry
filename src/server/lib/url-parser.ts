/**
 * Safe URL extraction and parsing utilities for message bodies and standalone domain inspection.
 * Normalizes bare domains and returns typed parsed structures without throwing on malformed links.
 * Collaborators: src/server/features/url-forensics/*, src/server/features/scam-analysis/*
 * Governs: CODE_QUALITY.md › Single Responsibility, SECURITY.md › Safe Parsing
 */
import { MAX_EXTRACTED_URLS } from '../config/limits.js';

const HTTP_TOKEN_REGEX = /\bhttps?:\/\/[^\s<>"')]+/gi;
const WWW_TOKEN_REGEX = /\bwww\.[^\s<>"')]+/gi;
const TRAILING_PUNCTUATION = new Set(['.', ',', ';', ':', '!', '?']);

/** Normalized components extracted from a candidate URL string. */
export interface ParsedUrlParts {
  readonly rawUrl: string;
  readonly protocol: string;
  readonly hostname: string;
  readonly path: string;
  readonly query: string;
  readonly hasUserInfo: boolean;
}

function trimTrailingPunctuation(token: string): string {
  let end = token.length;
  while (end > 0 && TRAILING_PUNCTUATION.has(token.charAt(end - 1))) {
    end -= 1;
  }
  return token.slice(0, end);
}

function addDefaultProtocol(candidate: string): string {
  if (/^https?:\/\//i.test(candidate)) {
    return candidate;
  }
  return `https://${candidate}`;
}

/** Parse a candidate URL or bare domain into normalized parts, or null when unparseable. */
export function parseCandidateUrl(rawInput: string): ParsedUrlParts | null {
  const trimmed = trimTrailingPunctuation(rawInput.trim());
  if (!trimmed || trimmed.includes(' ')) {
    return null;
  }
  const candidate = addDefaultProtocol(trimmed);
  if (!URL.canParse(candidate)) {
    return null;
  }
  const parsed = new URL(candidate);
  if (!parsed.hostname.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname)) {
    return null;
  }
  return {
    rawUrl: trimmed,
    protocol: parsed.protocol.replace(/:$/, '').toLowerCase(),
    hostname: parsed.hostname.toLowerCase(),
    path: parsed.pathname,
    query: parsed.search,
    hasUserInfo: parsed.username.length > 0 || parsed.password.length > 0,
  };
}

/** Extract up to MAX_EXTRACTED_URLS unique valid URLs from free-form message text. */
export function extractUrlsFromText(text: string): readonly ParsedUrlParts[] {
  const seen = new Set<string>();
  const results: ParsedUrlParts[] = [];
  const matches = [...(text.match(HTTP_TOKEN_REGEX) ?? []), ...(text.match(WWW_TOKEN_REGEX) ?? [])];

  for (const token of matches) {
    if (results.length >= MAX_EXTRACTED_URLS) {
      break;
    }
    const parsed = parseCandidateUrl(token);
    if (parsed && !seen.has(parsed.hostname + parsed.path)) {
      seen.add(parsed.hostname + parsed.path);
      results.push(parsed);
    }
  }
  return results;
}
