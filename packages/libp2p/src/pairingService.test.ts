import type { Connection, PeerId, StreamHandler } from "@libp2p/interface";
import { streamPair } from "@libp2p/utils";
import { multiaddr } from "@multiformats/multiaddr";
import { describe, expect, it, vi, type Mock } from "vitest";
import {
  pairingService,
  type PairingService,
  type PairingServiceComponents,
  type PairingStage,
} from "./pairingService.js";

const PROTOCOL = "/pairing/test/1.0.0";
type OpenStream = PairingServiceComponents["connectionManager"]["openStream"];
type GetConnections =
  PairingServiceComponents["connectionManager"]["getConnections"];

type TestNode = {
  components: PairingServiceComponents;
  handler?: StreamHandler;
  getConnections: Mock<GetConnections>;
  openStream: Mock<OpenStream>;
  peerId: PeerId;
  service: PairingService;
};

function testPeerId(value: string): PeerId {
  return {
    equals: (other: PeerId) => other.toString() === value,
    toString: () => value,
  } as PeerId;
}

function createTestNode(id: string): TestNode {
  const node = {} as TestNode;
  const openStream = vi.fn<OpenStream>();
  const getConnections = vi.fn<GetConnections>(() => []);
  const components = {
    connectionManager: {
      getConnections,
      openStream,
    },
    registrar: {
      handle: vi.fn(async (_protocol: string, handler: StreamHandler) => {
        node.handler = handler;
      }),
      unhandle: vi.fn(async () => {}),
    },
  } as unknown as PairingServiceComponents;

  node.components = components;
  node.getConnections = getConnections;
  node.openStream = openStream;
  node.peerId = testPeerId(id);
  node.service = pairingService(
    { pairedPeerTimeoutMs: 60_000, protocol: PROTOCOL },
    () => true,
  )(components);
  return node;
}

function connect(source: TestNode, target: TestNode) {
  source.openStream.mockImplementation(async (_target, _protocol, options) => {
    const [outbound, inbound] = await streamPair({ protocol: PROTOCOL });
    const outgoingConnection = {
      remotePeer: target.peerId,
    } as Connection;
    const incomingConnection = {
      remotePeer: source.peerId,
    } as Connection;
    options?.onProgress?.({
      detail: { connection: outgoingConnection, stream: outbound },
      type: "connection:opened-stream",
    });
    void target.handler?.(inbound, incomingConnection);
    return outbound;
  });
}

describe("PairingService connected target", () => {
  it.each([
    { name: "no addresses property", metadata: {} },
    { name: "undefined addresses", metadata: { addresses: undefined } },
    { name: "null addresses", metadata: { addresses: null } },
    { name: "string metadata", metadata: { addresses: "/ip4/127.0.0.1" } },
  ])(
    "pairs on the supplied limited connection without redialing ($name)",
    async ({ metadata }) => {
      const initiator = createTestNode("initiator");
      const provider = createTestNode("provider");
      await Promise.all([initiator.service.start(), provider.service.start()]);
      const newStream = vi.fn<Connection["newStream"]>(async () => {
        const [outbound, inbound] = await streamPair({ protocol: PROTOCOL });
        void provider.handler?.(inbound, {
          remotePeer: initiator.peerId,
        } as Connection);
        return outbound;
      });
      const connection = {
        remotePeer: provider.peerId,
        limits: { bytes: 128n },
        newStream,
      } as unknown as Connection;
      const signal = new AbortController().signal;
      const onStage = vi.fn();

      const target = {
        ...metadata,
        connection,
        secret: provider.service.secret,
      };

      try {
        await expect(
          initiator.service.pair(target, { signal, onStage }),
        ).resolves.toBe(provider.peerId);
        expect(newStream).toHaveBeenCalledExactlyOnceWith(PROTOCOL, {
          runOnLimitedConnection: true,
          signal,
        });
        expect(initiator.openStream).not.toHaveBeenCalled();
        expect(onStage.mock.calls.flat()).toEqual([
          "stream.opened",
          "request.written",
          "write.closed",
          "response.read",
          "read.closed",
        ]);
      } finally {
        await Promise.all([initiator.service.stop(), provider.service.stop()]);
      }
    },
  );

  it("does not open a stream or redial when canceled before pairing", async () => {
    const initiator = createTestNode("initiator");
    const newStream = vi.fn<Connection["newStream"]>();
    const connection = { newStream } as unknown as Connection;
    const abort = new Error("pairing canceled");
    const onStage = vi.fn();
    await expect(
      initiator.service.pair(
        { connection, secret: "test-secret" },
        { signal: AbortSignal.abort(abort), onStage },
      ),
    ).rejects.toBe(abort);
    expect(newStream).not.toHaveBeenCalled();
    expect(initiator.openStream).not.toHaveBeenCalled();
    expect(onStage).not.toHaveBeenCalled();
  });
});

describe("PairingService compatibility", () => {
  it("keeps the address path when a cached connection is absent", async () => {
    const initiator = createTestNode("initiator");
    const provider = createTestNode("provider");
    await Promise.all([initiator.service.start(), provider.service.start()]);
    connect(initiator, provider);

    try {
      const target = {
        addresses: [],
        secret: provider.service.secret,
        connection: undefined,
      };
      await expect(initiator.service.pair(target)).resolves.toBe(
        provider.peerId,
      );
      expect(initiator.openStream).toHaveBeenCalledOnce();
      expect(provider.service.isPaired(initiator.peerId)).toBe(true);
    } finally {
      await Promise.all([initiator.service.stop(), provider.service.stop()]);
    }
  });

  it.each([
    { name: "empty", addresses: [] },
    { name: "non-empty", addresses: [multiaddr("/ip4/127.0.0.1/tcp/1234")] },
  ])(
    "prefers a $name address list over a cached connection",
    async ({ addresses }) => {
      const initiator = createTestNode("initiator");
      const provider = createTestNode("provider");
      await Promise.all([initiator.service.start(), provider.service.start()]);
      connect(initiator, provider);
      const newStream = vi.fn<Connection["newStream"]>();
      const connection = {
        remotePeer: provider.peerId,
        newStream,
      } as unknown as Connection;
      const target = { addresses, connection, secret: provider.service.secret };

      try {
        await expect(initiator.service.pair(target)).resolves.toBe(
          provider.peerId,
        );
        expect(initiator.openStream).toHaveBeenCalledOnce();
        expect(initiator.openStream.mock.calls[0]?.[0]).toBe(addresses);
        expect(newStream).not.toHaveBeenCalled();
      } finally {
        await Promise.all([initiator.service.stop(), provider.service.stop()]);
      }
    },
  );

  it("keeps both peers paired when a timing observer fails", async () => {
    const initiator = createTestNode("initiator");
    const provider = createTestNode("provider");
    await Promise.all([initiator.service.start(), provider.service.start()]);
    connect(initiator, provider);
    const originalSecret = provider.service.secret;
    const onStage = vi.fn((stage: string) => {
      if (stage === "stream.opened") {
        return Promise.reject(new Error("async diagnostic failed"));
      }
      if (stage === "read.closed") {
        throw new Error("sync diagnostic failed");
      }
    });

    try {
      await expect(
        initiator.service.pair(
          { addresses: [], secret: originalSecret },
          { onStage },
        ),
      ).resolves.toBe(provider.peerId);
      expect(onStage).toHaveBeenCalledTimes(5);
      expect(initiator.service.isPaired(provider.peerId)).toBe(true);
      expect(provider.service.isPaired(initiator.peerId)).toBe(true);
      expect(provider.service.secret).not.toBe(originalSecret);
    } finally {
      await Promise.all([initiator.service.stop(), provider.service.stop()]);
    }
  });

  it("preserves the receiver of an options method used as a timing observer", async () => {
    const initiator = createTestNode("initiator");
    const provider = createTestNode("provider");
    await Promise.all([initiator.service.start(), provider.service.start()]);
    connect(initiator, provider);
    const options = {
      stages: [] as PairingStage[],
      onStage(stage: PairingStage) {
        this.stages.push(stage);
      },
    };

    try {
      await expect(
        initiator.service.pair(
          { addresses: [], secret: provider.service.secret },
          options,
        ),
      ).resolves.toBe(provider.peerId);
      expect(options.stages).toEqual([
        "stream.opened",
        "request.written",
        "write.closed",
        "response.read",
        "read.closed",
      ]);
    } finally {
      await Promise.all([initiator.service.stop(), provider.service.stop()]);
    }
  });

  it("keeps both peers paired when reading a timing observer fails", async () => {
    const initiator = createTestNode("initiator");
    const provider = createTestNode("provider");
    await Promise.all([initiator.service.start(), provider.service.start()]);
    connect(initiator, provider);
    const onStage = vi.fn();
    let reads = 0;
    const options = {
      get onStage() {
        if (++reads === 5) {
          throw new Error("diagnostic lookup failed");
        }
        return onStage;
      },
    };

    try {
      await expect(
        initiator.service.pair(
          { addresses: [], secret: provider.service.secret },
          options,
        ),
      ).resolves.toBe(provider.peerId);
      expect(reads).toBe(5);
      expect(onStage.mock.calls.flat()).toEqual([
        "stream.opened",
        "request.written",
        "write.closed",
        "response.read",
      ]);
      expect(initiator.service.isPaired(provider.peerId)).toBe(true);
      expect(provider.service.isPaired(initiator.peerId)).toBe(true);
    } finally {
      await Promise.all([initiator.service.stop(), provider.service.stop()]);
    }
  });
});

describe("PairingService secret rotation", () => {
  it("rotates both peers after pairing and rejects the consumed secret", async () => {
    const initiator = createTestNode("initiator");
    const provider = createTestNode("provider");
    const replay = createTestNode("replay");
    await Promise.all([
      initiator.service.start(),
      provider.service.start(),
      replay.service.start(),
    ]);
    connect(initiator, provider);
    connect(replay, provider);

    const initiatorSecret = initiator.service.secret;
    const providerSecret = provider.service.secret;
    const replaySecret = replay.service.secret;
    const initiatorSecrets: string[] = [];
    const providerSecrets: string[] = [];
    initiator.service.onSecretChanged((secret) =>
      initiatorSecrets.push(secret),
    );
    provider.service.onSecretChanged((secret) => providerSecrets.push(secret));

    try {
      await expect(
        initiator.service.pair({ addresses: [], secret: providerSecret }),
      ).resolves.toBe(provider.peerId);

      expect(initiator.service.secret).not.toBe(initiatorSecret);
      expect(provider.service.secret).not.toBe(providerSecret);
      expect(initiatorSecrets).toEqual([initiator.service.secret]);
      expect(providerSecrets).toEqual([provider.service.secret]);

      await expect(
        replay.service.pair({ addresses: [], secret: providerSecret }),
      ).rejects.toThrow("Pairing rejected");
      expect(replay.service.secret).toBe(replaySecret);
      expect(providerSecrets).toEqual([provider.service.secret]);
    } finally {
      await Promise.all([
        initiator.service.stop(),
        provider.service.stop(),
        replay.service.stop(),
      ]);
    }
  });

  it("accepts only one concurrent request with the same secret", async () => {
    const first = createTestNode("first");
    const second = createTestNode("second");
    const provider = createTestNode("provider");
    await Promise.all([
      first.service.start(),
      second.service.start(),
      provider.service.start(),
    ]);
    connect(first, provider);
    connect(second, provider);

    const secret = provider.service.secret;
    try {
      const results = await Promise.allSettled([
        first.service.pair({ addresses: [], secret }),
        second.service.pair({ addresses: [], secret }),
      ]);

      expect(
        results.filter(({ status }) => status === "fulfilled"),
      ).toHaveLength(1);
      expect(
        results.filter(({ status }) => status === "rejected"),
      ).toHaveLength(1);
      expect(provider.service.secret).not.toBe(secret);
    } finally {
      await Promise.all([
        first.service.stop(),
        second.service.stop(),
        provider.service.stop(),
      ]);
    }
  });
});

describe("PairingService timeout", () => {
  it("keeps a connected peer paired and starts a full timeout when refreshed offline", async () => {
    vi.useFakeTimers();
    const initiator = createTestNode("initiator");
    const provider = createTestNode("provider");
    await Promise.all([initiator.service.start(), provider.service.start()]);
    connect(initiator, provider);

    try {
      await initiator.service.pair({
        addresses: [],
        secret: provider.service.secret,
      });
      initiator.getConnections.mockReturnValue([
        {
          remotePeer: provider.peerId,
          status: "open",
        } as Connection,
      ]);

      await vi.advanceTimersByTimeAsync(60_000);
      expect(initiator.service.isPaired(provider.peerId)).toBe(true);

      initiator.getConnections.mockReturnValue([]);
      initiator.service.refresh(provider.peerId);
      await vi.advanceTimersByTimeAsync(59_999);
      expect(initiator.service.isPaired(provider.peerId)).toBe(true);
      await vi.advanceTimersByTimeAsync(1);
      expect(initiator.service.isPaired(provider.peerId)).toBe(false);
    } finally {
      await Promise.all([initiator.service.stop(), provider.service.stop()]);
      vi.useRealTimers();
    }
  });
});
