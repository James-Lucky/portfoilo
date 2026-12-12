import { setServers } from "node:dns";

// Optional, process-local workaround for networks that refuse Atlas SRV lookups.
export function configureMongoDns() {
  const servers = process.env.MONGODB_DNS_SERVERS?.split(",")
    .map(value => value.trim()).filter(Boolean);
  if (servers?.length) setServers(servers);
}
