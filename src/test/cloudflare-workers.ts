// Stand-in so unit tests can resolve `cloudflare:workers`; every test that
// imports it mocks the real specifier through `vi.mock`.
export const env: unknown = undefined
