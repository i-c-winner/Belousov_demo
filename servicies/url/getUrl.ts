function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL || 'undefinden';
}

function getBDUrl(): string {
  return process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT_URL || 'undefinden';
}
export { getBaseUrl, getBDUrl };
