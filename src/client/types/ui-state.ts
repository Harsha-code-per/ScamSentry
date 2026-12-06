/**
 * Client-side discriminated-union UI state types and route identifiers.
 * Makes loading, success, and error states mutually exclusive and type-safe.
 * Collaborators: src/client/hooks/*, src/client/pages/*
 * Governs: CODE_QUALITY.md › Make Illegal States Unrepresentable
 */

/** Supported application routes across Landing Page and Workspace modules. */
export type AppRoute =
  '/' | '/app/scanner' | '/app/url-inspector' | '/app/social-engineering' | '/app/prevention';

/** Generic async request state machine. */
export type AsyncState<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'done'; readonly data: T }
  | { readonly status: 'error'; readonly message: string };
