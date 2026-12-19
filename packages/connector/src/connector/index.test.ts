import { ccc } from "@ckb-ccc/ccc";
import { LitElement, PropertyValues } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ConnectorConnection,
  ConnectorConnectionEvent,
} from "../events/external.js";
import { ClientWithFeeRate } from "./client.js";
import { WebComponentConnector } from "./index.js";

function createClient(mainnet = false): ccc.Client {
  const config = {
    transport: {
      request: async (): Promise<never> => {
        throw new Error("Unexpected Client request");
      },
    },
  };
  return mainnet
    ? ccc.ClientPublicMainnet.new(config)
    : ccc.ClientPublicTestnet.new(config);
}

function createSigner(client: ccc.Client) {
  let connected = true;
  const replacedListeners = new Set<() => void>();
  const close = vi.fn();
  const replace = () => {
    if (!connected) {
      return;
    }
    connected = false;
    const listeners = [...replacedListeners];
    replacedListeners.clear();
    listeners.forEach((listener) => listener());
  };
  const disconnect = vi.fn(async () => {
    if (!connected) {
      return;
    }
    close();
    replace();
  });
  const signer = {
    client,
    disconnect,
    icon: undefined,
    isConnected: vi.fn(async () => connected),
    name: "Khie",
    onReplaced(listener: () => void) {
      replacedListeners.add(listener);
      return () => replacedListeners.delete(listener);
    },
  } as unknown as ccc.SignerJsonRpc;

  return { close, disconnect, replace, signer };
}

function connectKhie(
  connector: WebComponentConnector,
  signer: ccc.SignerJsonRpc,
) {
  let connectionOwner: ccc.Owner<ConnectorConnection> | undefined;
  connector.addEventListener(
    ConnectorConnectionEvent.eventName,
    (event: Event) => {
      const connectedEvent = event as ConnectorConnectionEvent;
      connectedEvent.stopPropagation();
      if (
        connectedEvent.connectionOwner &&
        !connectedEvent.connectionOwner.isValid
      ) {
        return;
      }
      const owner = connectedEvent.connectionOwner?.map(
        (connection) => connection,
      );
      const previous = connectionOwner;
      connectionOwner = owner;
      void previous?.dispose();
      if (!owner) {
        return;
      }
      owner.value.signerInfo.signer.onReplaced(() => {
        void owner.dispose();
      });
    },
  );

  const wallet = { icon: "", name: "Khie" };
  const signerInfo = new ccc.SignerInfo(wallet.name, signer);
  const sourceOwner = new ccc.OwnerUnique(
    { signerInfo, wallet },
    ({ signerInfo }) => signerInfo.signer.disconnect(),
  );
  const event = new ConnectorConnectionEvent(sourceOwner);
  (
    connector as unknown as { handleKhieConnected(): void }
  ).handleKhieConnected();

  expect(event.cancelBubble).toBe(false);
  expect(sourceOwner.value).toEqual({ signerInfo, wallet });
  connector.dispatchEvent(event);

  expect(event.cancelBubble).toBe(true);
  expect(() => sourceOwner.value).toThrow(/moved or disposed/i);
  expect(connectionOwner).toBeDefined();
  return connectionOwner!;
}

function signersControllerFrom(connector: WebComponentConnector) {
  return (
    connector as unknown as {
      signersControllerInner: {
        wallets: ccc.WalletWithSigners[];
        refresh(): Promise<void>;
      };
    }
  ).signersControllerInner;
}

describe("WebComponentConnector connection lifecycle", () => {
  afterEach(() => vi.unstubAllGlobals());

  function createConnector() {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
      },
    });
    return new WebComponentConnector();
  }

  it("forwards ownership while retaining borrowed connection state", async () => {
    const connector = createConnector();
    const client = createClient();
    const { close, signer } = createSigner(client);
    const connected = vi.fn();
    const cleared = vi.fn();
    connector.client = client;
    connector.addEventListener(
      ConnectorConnectionEvent.eventName,
      (event: Event) => {
        if ((event as ConnectorConnectionEvent).connectionOwner) {
          connected();
        } else {
          cleared();
        }
      },
    );

    const connectionOwner = connectKhie(connector, signer);
    expect(connected).toHaveBeenCalledOnce();
    expect(connector.signer?.signer).toBe(signer);
    expect(
      (
        connector as unknown as {
          connection?: ConnectorConnection;
        }
      ).connection?.signerInfo.signer,
    ).toBe(signer);

    await connectionOwner.dispose();
    expect(close).toHaveBeenCalledOnce();
    expect(cleared).toHaveBeenCalledOnce();
    expect(connector.signer).toBeUndefined();
    expect(
      (
        connector as unknown as {
          connection?: ConnectorConnection;
        }
      ).connection,
    ).toBeUndefined();
  });

  it("uses the document title when the application name is not configured", () => {
    vi.stubGlobal("document", {
      querySelector: vi.fn((selector: string) =>
        selector === "head title" ? { text: "Page title" } : null,
      ),
    });
    const connector = createConnector();

    expect((connector as unknown as { appName: string }).appName).toBe(
      "Page title",
    );

    connector.name = "Configured name";
    expect((connector as unknown as { appName: string }).appName).toBe(
      "Configured name",
    );
  });

  it("does not disconnect a controller signer when its owner is disposed", async () => {
    const connector = createConnector();
    const client = createClient();
    const { close, signer } = createSigner(client);
    const wallet = { icon: "", name: "Wallet" };
    const signerInfo = new ccc.SignerInfo("Signer", signer);
    const walletWithSigners = { ...wallet, signers: [signerInfo] };
    let connectionOwner: ccc.Owner<ConnectorConnection> | undefined;
    const connected = vi.fn();
    connector.client = client;
    connector.addEventListener(
      ConnectorConnectionEvent.eventName,
      (event: Event) => {
        const eventOwner = (event as ConnectorConnectionEvent).connectionOwner;
        if (eventOwner) {
          connected();
          connectionOwner = eventOwner.map((connection) => connection);
        }
      },
    );

    (
      connector as unknown as {
        signerName?: string;
        walletName?: string;
      }
    ).walletName = wallet.name;
    (
      connector as unknown as {
        signerName?: string;
        walletName?: string;
      }
    ).signerName = signerInfo.name;
    signersControllerFrom(connector).wallets = [walletWithSigners];
    connector.refreshSigner();
    await vi.waitFor(() => expect(connectionOwner).toBeDefined());

    expect(connectionOwner?.value).toEqual({
      signerInfo,
      wallet: walletWithSigners,
    });
    expect(connected).toHaveBeenCalledOnce();
    signersControllerFrom(connector).refresh = () => Promise.resolve();
    await connectionOwner?.dispose();
    expect(close).not.toHaveBeenCalled();
  });

  it("replaces a selected connection without an intermediate clear", async () => {
    const connector = createConnector();
    const client = createClient();
    const previous = createSigner(client);
    const next = createSigner(client);
    const transitions: Array<ccc.Signer | undefined> = [];
    connector.client = client;
    connector.addEventListener(
      ConnectorConnectionEvent.eventName,
      (event: Event) => {
        transitions.push(
          (event as ConnectorConnectionEvent).connectionOwner?.value.signerInfo
            .signer,
        );
      },
    );
    connectKhie(connector, previous.signer);

    const wallet = { icon: "", name: "Wallet" };
    const signerInfo = new ccc.SignerInfo("Signer", next.signer);
    signersControllerFrom(connector).wallets = [
      { ...wallet, signers: [signerInfo] },
    ];
    (
      connector as unknown as {
        handleConnected(connection: {
          signerName: string;
          walletName: string;
        }): void;
      }
    ).handleConnected({
      signerName: signerInfo.name,
      walletName: wallet.name,
    });

    await vi.waitFor(() => expect(connector.signer?.signer).toBe(next.signer));
    await vi.waitFor(() => expect(previous.disconnect).toHaveBeenCalledOnce());
    expect(transitions).toEqual([previous.signer, next.signer]);

    connector.disconnect();
    await vi.waitFor(() => expect(next.disconnect).toHaveBeenCalledOnce());
  });

  it("clears signer state when the signer is replaced", async () => {
    const connector = createConnector();
    const client = createClient();
    const { replace, signer } = createSigner(client);
    connector.client = client;
    const connectionOwner = connectKhie(connector, signer);

    replace();
    await vi.waitFor(() =>
      expect(() => connectionOwner.value).toThrow(/moved or disposed/i),
    );

    expect(connector.signer).toBeUndefined();
  });

  it("ignores a connection event whose ownership is no longer active", async () => {
    const connector = createConnector();
    const client = createClient();
    const current = createSigner(client);
    const stale = createSigner(client);
    connector.client = client;
    const currentOwner = connectKhie(connector, current.signer);
    const wallet = { icon: "", name: "Khie" };
    const staleOwner = new ccc.OwnerUnique(
      {
        signerInfo: new ccc.SignerInfo(wallet.name, stale.signer),
        wallet,
      },
      ({ signerInfo }) => signerInfo.signer.disconnect(),
    );
    await staleOwner.dispose();

    connector.dispatchEvent(new ConnectorConnectionEvent(staleOwner));

    expect(connector.signer?.signer).toBe(current.signer);
    await currentOwner.dispose();
  });

  it("runs a delayed transition after cleaning up its scene", () => {
    vi.useFakeTimers();
    try {
      const connector = createConnector();
      const order: string[] = [];
      connector.addEventListener("close", () => order.push("close"));
      (connector as unknown as { backToHome(): void }).backToHome = () =>
        order.push("cleanup");

      connector.close(() => order.push("transition"));
      expect(order).toEqual([]);
      vi.advanceTimersByTime(150);

      expect(order).toEqual(["close", "cleanup", "transition"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("disconnects the Khie signer when the Client changes", async () => {
    const connector = createConnector();
    const firstClient = ClientWithFeeRate.from(createClient());
    const secondClient = ClientWithFeeRate.from(createClient(true));
    const { close, disconnect, signer } = createSigner(firstClient);
    connector.client = firstClient;
    connectKhie(connector, signer);
    signersControllerFrom(connector).refresh = () => Promise.resolve();

    connector.client = secondClient;
    connector.willUpdate(new Map([["client", firstClient]]) as PropertyValues);
    await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());

    expect(disconnect).toHaveBeenCalled();
    expect(connector.signer).toBeUndefined();
  });

  it("keeps a controller signer until refresh replaces it", async () => {
    const connector = createConnector();
    const firstClient = ClientWithFeeRate.from(createClient());
    const secondClient = ClientWithFeeRate.from(createClient(true));
    const { close, signer } = createSigner(firstClient);
    const wallet = { icon: "", name: "Wallet" };
    const signerInfo = new ccc.SignerInfo("Signer", signer);
    const refresh = vi.fn(() => Promise.resolve());
    connector.client = firstClient;
    (
      connector as unknown as {
        signerName?: string;
        walletName?: string;
      }
    ).walletName = wallet.name;
    (
      connector as unknown as {
        signerName?: string;
        walletName?: string;
      }
    ).signerName = signerInfo.name;
    signersControllerFrom(connector).refresh = refresh;

    const controller = signersControllerFrom(connector);
    controller.wallets = [{ ...wallet, signers: [signerInfo] }];
    connector.refreshSigner();
    await vi.waitFor(() => expect(connector.signer?.signer).toBe(signer));

    connector.client = secondClient;
    connector.willUpdate(new Map([["client", firstClient]]) as PropertyValues);

    expect(close).not.toHaveBeenCalled();
    expect(connector.signer?.signer).toBe(signer);
    expect(refresh).toHaveBeenCalledOnce();
  });
});

describe("WebComponentConnector saved connection", () => {
  // Exercise the connector lifecycle without Lit's browser-only rendering.
  beforeEach(() => {
    vi.spyOn(LitElement.prototype, "connectedCallback").mockImplementation(
      () => {},
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function mount(raw: string | null) {
    const getItem = vi.fn(() => raw);
    vi.stubGlobal("window", { localStorage: { getItem } });
    const connector = new WebComponentConnector();
    const refresh = vi
      .spyOn(connector, "refreshSigner")
      .mockImplementation(() => {});
    connector.connectedCallback();
    const selection = connector as unknown as {
      signerName?: string;
      walletName?: string;
    };
    expect(getItem).toHaveBeenCalledWith("ccc-connection-info");
    expect(refresh).toHaveBeenCalledOnce();
    return { connector, getItem, refresh, selection };
  }

  it.each([
    null,
    "{",
    "",
    "null",
    "[]",
    '"wallet"',
    "true",
    "42",
    "{}",
    '{"signerName":1,"walletName":"Wallet"}',
    '{"signerName":"Signer","walletName":{}}',
    '{"signerName":"Signer"}',
    '{"walletName":"Wallet"}',
  ])("mounts without a saved selection for %s", (raw) => {
    const { selection } = mount(raw);
    expect(selection.signerName).toBeUndefined();
    expect(selection.walletName).toBeUndefined();
  });

  it("restores valid names and clears stale names on a corrupt remount", () => {
    const { connector, getItem, refresh, selection } = mount(
      JSON.stringify({ signerName: "Signer", walletName: "Wallet" }),
    );
    expect(selection.signerName).toBe("Signer");
    expect(selection.walletName).toBe("Wallet");
    getItem.mockReturnValue("{");
    connector.connectedCallback();
    expect(selection.signerName).toBeUndefined();
    expect(selection.walletName).toBeUndefined();
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it("continues mounting when reading localStorage throws", () => {
    const { connector, getItem, refresh, selection } = mount(null);
    getItem.mockImplementation(() => {
      throw new Error("Storage denied");
    });
    expect(() => connector.connectedCallback()).not.toThrow();
    expect(selection.signerName).toBeUndefined();
    expect(selection.walletName).toBeUndefined();
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});

describe("WebComponentConnector modal close lifecycle", () => {
  afterEach(() => vi.useRealTimers());

  it("closes the active scene and returns home after its dismissal animation", () => {
    vi.useFakeTimers();
    const connector = new WebComponentConnector();
    const closeScene = vi.fn();
    const onClosed = vi.fn();
    const dispatch = vi.spyOn(connector, "dispatchEvent");
    const state = connector as unknown as {
      pairingKhie: boolean;
      mainRef: { value: { style: { height: string } } };
      contentRef: { value: { firstElementChild: { close: () => void } } };
    };
    state.pairingKhie = true;
    state.mainRef = { value: { style: { height: "320px" } } };
    state.contentRef = { value: { firstElementChild: { close: closeScene } } };

    connector.close(onClosed);
    expect(state.mainRef.value.style.height).toBe("0");
    expect(closeScene).not.toHaveBeenCalled();
    vi.advanceTimersByTime(150);
    expect(closeScene).toHaveBeenCalledOnce();
    expect(state.pairingKhie).toBe(false);
    expect(dispatch).toHaveBeenCalledOnce();
    expect(onClosed).toHaveBeenCalledOnce();
  });
});
