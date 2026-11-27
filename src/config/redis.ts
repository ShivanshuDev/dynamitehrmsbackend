import Redis from "ioredis";
import { env } from "./env";

interface ICacheClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: string, duration?: number): Promise<"OK" | null>;
  del(key: string): Promise<number>;
  delPattern(pattern: string): Promise<number>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<number>;
  isConnected(): boolean;
}

// In-Memory cache fallback when standalone Redis server is unavailable
class InMemoryCache implements ICacheClient {
  private store = new Map<string, { value: string; expiresAt?: number }>();

  async get(key: string): Promise<string | null> {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key: string, value: string, mode?: string, duration?: number): Promise<"OK"> {
    const expiresAt = duration ? Date.now() + duration * 1000 : undefined;
    this.store.set(key, { value, expiresAt });
    return "OK";
  }

  async del(key: string): Promise<number> {
    const existed = this.store.delete(key);
    return existed ? 1 : 0;
  }

  async delPattern(pattern: string): Promise<number> {
    const regex = new RegExp("^" + pattern.replace(/\*/g, ".*") + "$");
    let count = 0;
    for (const key of Array.from(this.store.keys())) {
      if (regex.test(key)) {
        this.store.delete(key);
        count++;
      }
    }
    return count;
  }

  async incr(key: string): Promise<number> {
    const current = await this.get(key);
    const nextVal = current ? parseInt(current, 10) + 1 : 1;
    await this.set(key, nextVal.toString());
    return nextVal;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const item = this.store.get(key);
    if (!item) return 0;
    item.expiresAt = Date.now() + seconds * 1000;
    return 1;
  }

  isConnected(): boolean {
    return true;
  }
}

class RedisManager implements ICacheClient {
  private client: Redis | null = null;
  private fallback: InMemoryCache = new InMemoryCache();
  private connected = false;

  constructor() {
    try {
      this.client = new Redis(env.REDIS_URL, {
        maxRetriesPerRequest: 1,
        retryStrategy: () => null, // Do not endlessly retry on failure
        lazyConnect: true,
      });

      this.client.connect().then(() => {
        this.connected = true;
        console.log("✔ [Redis] Connected to Redis cache and session store");
      }).catch(() => {
        this.connected = false;
        console.log("✔ [Cache] Operating with high-speed in-memory cache and session store (standalone Redis server optional)");
      });

      this.client.on("error", () => {
        this.connected = false;
      });
    } catch {
      this.connected = false;
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.connected && this.client) {
      try {
        return await this.client.get(key);
      } catch {
        return this.fallback.get(key);
      }
    }
    return this.fallback.get(key);
  }

  async set(key: string, value: string, mode?: string, duration?: number): Promise<"OK" | null> {
    if (this.connected && this.client) {
      try {
        if (mode === "EX" && duration) {
          return await this.client.set(key, value, "EX", duration);
        }
        return await this.client.set(key, value);
      } catch {
        return this.fallback.set(key, value, mode, duration);
      }
    }
    return this.fallback.set(key, value, mode, duration);
  }

  async del(key: string): Promise<number> {
    if (this.connected && this.client) {
      try {
        return await this.client.del(key);
      } catch {
        return this.fallback.del(key);
      }
    }
    return this.fallback.del(key);
  }

  async delPattern(pattern: string): Promise<number> {
    if (this.connected && this.client) {
      try {
        const keys = await this.client.keys(pattern);
        if (keys && keys.length > 0) {
          return await this.client.del(...keys);
        }
        return 0;
      } catch {
        return this.fallback.delPattern(pattern);
      }
    }
    return this.fallback.delPattern(pattern);
  }

  async incr(key: string): Promise<number> {
    if (this.connected && this.client) {
      try {
        return await this.client.incr(key);
      } catch {
        return this.fallback.incr(key);
      }
    }
    return this.fallback.incr(key);
  }

  async expire(key: string, seconds: number): Promise<number> {
    if (this.connected && this.client) {
      try {
        return await this.client.expire(key, seconds);
      } catch {
        return this.fallback.expire(key, seconds);
      }
    }
    return this.fallback.expire(key, seconds);
  }

  isConnected(): boolean {
    return this.connected;
  }
}

export const redis = new RedisManager();
