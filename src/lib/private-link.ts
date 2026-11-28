// Where a browser keeps the link with a private showroom's key: by run while the brand builds, by brand afterwards.
// Shared by the server page and the client components, so it lives outside any "use client" file.
export const linkKeyFor = {
  run: (id: string) => `inherit_link_run_${id}`,
  brand: (host: string) => `inherit_link_${host}`,
};
